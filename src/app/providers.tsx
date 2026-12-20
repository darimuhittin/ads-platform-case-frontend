"use client";

import React, { ReactNode, useEffect } from "react";

import { useRouter } from "next/navigation";

import { Provider } from "react-redux";
import { store } from "@/redux/store";
import { initAuth } from "@/redux/slices/authSlice";

import Layout from "@/components/layout/Layout";
import { Toaster } from "@/components/ui/sonner";

import { registerRouter } from "@/services/navigationHelper";

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const router = useRouter();

  useEffect(() => {
    store.dispatch(initAuth());
  }, []);

  useEffect(() => {
    registerRouter(router);
  }, [router]);

  return (
    <Provider store={store}>
      <Layout>{children}</Layout>
      <Toaster expand={true} richColors />
    </Provider>
  );
}
