import { configureStore } from "@reduxjs/toolkit";
import auditionReducer from '@/auditions/redux/auditionSlice'

export const store = () => {
  return configureStore({
    reducer: {
      audition: auditionReducer,
    },
  });
};

export type AppStore = ReturnType<typeof store>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
