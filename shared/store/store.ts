import { configureStore } from "@reduxjs/toolkit";
import auditionReducer from "@/Auditions/redux/auditionSlice";
import castCrewReducer from "@/CastCrew/redux/castCrewSlice";

import storage from "redux-persist/lib/storage";
import { persistReducer, persistStore } from "redux-persist";

const auditionPersistConfig = {
  key: "audition",
  storage,
  whitelist: ["selectedMovie"], // ONLY persist this
};

const persistedAuditionReducer = persistReducer(
  auditionPersistConfig,
  auditionReducer,
);
export const store = configureStore({
  reducer: {
    audition: persistedAuditionReducer,
    castCrew: castCrewReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);

export type AppStore = ReturnType<typeof store>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
