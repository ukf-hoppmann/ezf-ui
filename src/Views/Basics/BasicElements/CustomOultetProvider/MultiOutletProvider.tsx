import React, { createContext, useContext, useMemo, useState } from "react";

type OutletName = string

type OutletState = Partial<Record<OutletName, React.ReactNode>>;

type MultiOutletContextType = {
  content: OutletState;
  setContent: (name: OutletName, value: React.ReactNode) => void;
  clearContent: (name: OutletName) => void;
  clearAll: () => void;
};

const MultiOutletContext = createContext<MultiOutletContextType | null>(null);

type MultiOutletProviderProps = {
  children: React.ReactNode;
};

export function MultiOutletProvider({ children }: MultiOutletProviderProps) {
  const [content, setContentState] = useState<OutletState>({});

  const value = useMemo<MultiOutletContextType>(
    () => ({
      content,
      setContent: (name, value) => {
        setContentState((prev) => ({
          ...prev,
          [name]: value,
        }));
      },
      clearContent: (name) => {
        setContentState((prev) => {
          const next = { ...prev };
          delete next[name];
          return next;
        });
      },
      clearAll: () => setContentState({}),
    }),
    [content]
  );

  return (
    <MultiOutletContext.Provider value={value}>
      {children}
    </MultiOutletContext.Provider>
  );
}

function useOutlets(): MultiOutletContextType {
  const context = useContext(MultiOutletContext);
  if (!context) {
    throw new Error("useOutlets must be used inside MultiOutletProvider");
  }
  return context;
}

type MultiOutletProps = {
  name: OutletName;
  fallback?: React.ReactNode;
};

function NamedOutlet({ name, fallback = null }: MultiOutletProps) {
  const { content } = useOutlets();
  return <>{content[name] ?? fallback}</>;
}


function BodyOutlet({ fallback = null }: { fallback?: React.ReactNode }) {
  return <NamedOutlet name="body" fallback={fallback} />;
}

function HeaderOutlet({ fallback = null }: { fallback?: React.ReactNode }) {
  return <NamedOutlet name="header" fallback={fallback} />;
}

function FooterOutlet({ fallback = null }: { fallback?: React.ReactNode }) {
  return <NamedOutlet name="footer" fallback={fallback} />;
}

function BaseOutlet({ fallback = null }: { fallback?: React.ReactNode }) {
  return <NamedOutlet name="basic" fallback={fallback} />;
}


export {
  NamedOutlet,

  BaseOutlet,
  BodyOutlet,
  HeaderOutlet,
  FooterOutlet,
}