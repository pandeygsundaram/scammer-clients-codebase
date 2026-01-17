"use client";
import { useRef } from "react";
import { Provider as ReduxProvider } from "react-redux";
import { store, AppStore } from "./store";

export default function Provider({ children }: { children: React.ReactNode }) {
  const storeRef = useRef<AppStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = store();
  }

  return <ReduxProvider store={storeRef.current}>{children}</ReduxProvider>;
}
