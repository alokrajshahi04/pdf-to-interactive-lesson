"use client";

import { createContext, useContext, type ReactNode } from "react";

type Capabilities = { auth: boolean; uploads: boolean };
const Context = createContext<Capabilities>({ auth: false, uploads: false });

export function SiteCapabilities({ children, ...capabilities }: Capabilities & { children: ReactNode }) {
  return <Context.Provider value={capabilities}>{children}</Context.Provider>;
}

export function useSiteCapabilities() {
  return useContext(Context);
}
