import { configureStore } from "@reduxjs/toolkit";
import auditionReducer from "@/components/auditions/redux/auditionSlice";
import castCrewReducer from "@/components/cast-crew/redux/castCrewSlice";
import { applicationListingApi } from "@/components/auditions/api/applicationListingApi";
import { talentDatabaseApi } from "@/components/auditions/api/talentDatabaseApi"

import storage from "redux-persist/lib/storage";
import { persistReducer, persistStore } from "redux-persist";

const auditionPersistConfig = {
  key: "audition",
  storage,
  whitelist: ["selectedMovie"],
};

const castCrewPersistConfig = {
  key: "castCrew",
  storage,
  whitelist: ["profile"],
};

const persistedAuditionReducer = persistReducer(
  auditionPersistConfig,
  auditionReducer,
);

const persistedCastCrewReducer = persistReducer(
  castCrewPersistConfig,
  castCrewReducer,
);

export const store = configureStore({
  reducer: {
    audition: persistedAuditionReducer,
    castCrew: persistedCastCrewReducer,
    [talentDatabaseApi.reducerPath]: talentDatabaseApi.reducer,
    [applicationListingApi.reducerPath]: applicationListingApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(applicationListingApi.middleware, talentDatabaseApi.middleware),
});

export const persistor = persistStore(store);

export type AppStore = typeof store;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];