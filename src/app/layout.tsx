import type { ReactNode } from "react";

/**
 * Passthrough root layout so `app/[locale]/layout.tsx` owns `<html lang>`.
 * Required by the App Router; locale layout sets language for SSR crawlers.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
