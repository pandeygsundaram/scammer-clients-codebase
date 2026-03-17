import { configureStore } from "@reduxjs/toolkit";
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import auditionReducer from "@/components/auditions/redux/auditionSlice";
import castCrewReducer from "@/components/cast-crew/redux/castCrewSlice";
import { applicationListingApi } from "@/components/auditions/api/applicationListingApi";
import { talentApi } from "@/components/auditions/api/talentDatabaseApi";
import { auditionApi } from "@/components/auditions/api/auditionApi";
import { auditionApiCastCrew } from "@/components/cast-crew/lib/api";
import onboardingReducer from "@/store/slices/onboardingSlice";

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
    [auditionApi.reducerPath]: auditionApi.reducer,
    [talentApi.reducerPath]: talentApi.reducer,
    [auditionApiCastCrew.reducerPath]: auditionApiCastCrew.reducer,
    [applicationListingApi.reducerPath]: applicationListingApi.reducer,
    onboarding: onboardingReducer, // ← added
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(
      applicationListingApi.middleware,
      talentApi.middleware,
      auditionApi.middleware,
      auditionApiCastCrew.middleware,
    ),
});

export const persistor = persistStore(store);

export type AppStore = typeof store;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

// Typed hooks — export from here so the whole app uses one source of truth
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;