"use client";

import { Provider } from "react-redux";
import { store } from "@/state/store";
import AppWalletProvider from "@/app/components/AppWalletProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AppWalletProvider>{children}</AppWalletProvider>
    </Provider>
  );
}
