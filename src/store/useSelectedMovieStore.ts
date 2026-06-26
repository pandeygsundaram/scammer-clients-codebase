import { create } from "zustand";
import type { MovieItem } from "@/lib/api/messages";

export type MessageMovie = MovieItem;

type SelectedMovieStore = {
  movies: MessageMovie[];
  selectedMovieId: string | null;
  selectedMovie: MessageMovie | null;
  setMovies: (movies: MessageMovie[]) => void;
  setSelectedMovieId: (movieId: string | null) => void;
  clearSelectedMovie: () => void;
};

export const useSelectedMovieStore = create<SelectedMovieStore>((set, get) => ({
  movies: [],
  selectedMovieId: null,
  selectedMovie: null,

  setMovies: (movies) => {
    const selectedMovieId = get().selectedMovieId;

    set({
      movies,
      selectedMovie: selectedMovieId
        ? movies.find((movie) => String(movie.id) === String(selectedMovieId)) ??
          null
        : null,
    });
  },

  setSelectedMovieId: (movieId) => {
    const movies = get().movies;

    set({
      selectedMovieId: movieId,
      selectedMovie: movieId
        ? movies.find((movie) => String(movie.id) === String(movieId)) ?? null
        : null,
    });
  },

  clearSelectedMovie: () => {
    set({
      selectedMovieId: null,
      selectedMovie: null,
    });
  },
}));