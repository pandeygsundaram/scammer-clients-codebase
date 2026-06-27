import { create } from "zustand";
import type { MovieItem } from "@/lib/api/messages";

export type MessageMovie = MovieItem;

type SelectedMovieStore = {
  movies: MessageMovie[];
  setMovies: (movies: MessageMovie[]) => void;
  clearMovies: () => void;
};

export const useSelectedMovieStore = create<SelectedMovieStore>((set) => ({
  movies: [],

  setMovies: (movies) => {
    set({ movies });
  },

  clearMovies: () => {
    set({ movies: [] });
  },
}));