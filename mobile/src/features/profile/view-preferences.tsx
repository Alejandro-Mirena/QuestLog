import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

type ViewPreferences = {
  showExampleActivity: boolean;
  showFriends: boolean;
  setShowExampleActivity: (value: boolean) => void;
  setShowFriends: (value: boolean) => void;
};

const ViewPreferencesContext = createContext<ViewPreferences | null>(null);

export function ViewPreferencesProvider({ children }: { children: ReactNode }) {
  const [showExampleActivity, setShowExampleActivity] = useState(true);
  const [showFriends, setShowFriends] = useState(true);

  const value = useMemo(
    () => ({
      showExampleActivity,
      showFriends,
      setShowExampleActivity,
      setShowFriends,
    }),
    [showExampleActivity, showFriends]
  );

  return (
    <ViewPreferencesContext.Provider value={value}>
      {children}
    </ViewPreferencesContext.Provider>
  );
}

export function useViewPreferences() {
  const context = useContext(ViewPreferencesContext);

  if (!context) {
    throw new Error(
      "useViewPreferences debe usarse dentro de <ViewPreferencesProvider>"
    );
  }

  return context;
}
