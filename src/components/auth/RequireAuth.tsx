"use client";

import { ReactNode, useEffect } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { RootState } from "@/redux/store";

interface RequireAuthProps {
  children: ReactNode;
  /** Rendered while the session is being restored or the redirect happens. */
  fallback?: ReactNode;
}

/** Renders its children only for signed-in users; sends everyone else to /login. */
export default function RequireAuth({
  children,
  fallback = null,
}: RequireAuthProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useSelector(
    (state: RootState) => state.auth,
  );

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
