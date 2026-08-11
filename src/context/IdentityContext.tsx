import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Identity } from "../types/identity";

type IdentityState = {
  identity: Identity | null;
  isReady: boolean;
  setIdentity: (identity: Identity) => void;
  clearIdentity: () => void;
};

const IdentityContext = createContext<IdentityState | null>(null);

export function IdentityProvider({ children }: { children: ReactNode }) {
  const [identity, setIdentityState] = useState<Identity | null>(null);

  const setIdentity = useCallback((value: Identity) => {
    setIdentityState(value);
  }, []);

  const clearIdentity = useCallback(() => {
    setIdentityState(null);
  }, []);

  return (
    <IdentityContext.Provider
      value={{ identity, isReady: identity !== null, setIdentity, clearIdentity }}
    >
      {children}
    </IdentityContext.Provider>
  );
}

export function useIdentity() {
  const context = useContext(IdentityContext);
  if (!context) {
    throw new Error("useIdentity must be used within an IdentityProvider");
  }
  return context;
}
