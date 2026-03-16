// store/StoreProvider.tsx
"use client";

import { useRef } from "react";
import { Provider } from "react-redux";
import { store } from "./index";

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  // Using a ref ensures we create the store only once per component tree,
  // which is important in Next.js App Router with server components.
  const storeRef = useRef(store);

  return <Provider store={storeRef.current}>{children}</Provider>;
}