import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { INITIAL_GAMES, INITIAL_REVIEWS } from "./library-data";
import type { LibraryStatus, LogGame, Review } from "./library-types";
import { setGameRating, setGameReview } from "./review-rating";

type LibraryContextValue = {
  games: LogGame[];
  reviews: Review[];
  addGame: (game: LogGame) => void;
  updateGameStatus: (id: string, status: LibraryStatus) => void;
  rateGame: (id: string, rating: number) => void;
  saveReview: (id: string, rating: number, text: string) => void;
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

  const saveReview = useCallback(
    (id: string, rating: number, text: string) => {
      setReviews((current) => setGameReview(current, id, rating, text));
    },
    []
  );

  const value = useMemo(
    () => ({ games, reviews, addGame, updateGameStatus, rateGame, saveReview }),
    [games, reviews, addGame, updateGameStatus, rateGame, saveReview]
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
