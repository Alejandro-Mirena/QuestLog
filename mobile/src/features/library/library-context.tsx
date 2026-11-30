import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { INITIAL_GAMES, INITIAL_REVIEWS } from "./library-data";
import type { LibraryStatus, LogGame, Review } from "./library-types";
import { setGameRating } from "./review-rating";

type LibraryContextValue = {
  games: LogGame[];
  reviews: Review[];
  addGame: (game: LogGame) => void;
  updateGameStatus: (id: string, status: LibraryStatus) => void;
  rateGame: (id: string, rating: number) => void;
};

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [games, setGames] = useState<LogGame[]>(INITIAL_GAMES);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);

  const addGame = useCallback((game: LogGame) => {
    setGames((current) => [game, ...current]);
  }, []);

  const updateGameStatus = useCallback((id: string, status: LibraryStatus) => {
    setGames((current) =>
      current.map((game) => (game.id === id ? { ...game, status } : game))
    );
  }, []);

  const rateGame = useCallback((id: string, rating: number) => {
    setReviews((current) => setGameRating(current, id, rating));
  }, []);

  const value = useMemo(
    () => ({ games, reviews, addGame, updateGameStatus, rateGame }),
    [games, reviews, addGame, updateGameStatus, rateGame]
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const context = useContext(LibraryContext);

  if (!context) {
    throw new Error("useLibrary debe usarse dentro de <LibraryProvider>");
  }

  return context;
}
