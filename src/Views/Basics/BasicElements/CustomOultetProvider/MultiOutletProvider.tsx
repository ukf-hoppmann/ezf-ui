/**
 * MultiOutletProvider supplies a context for managing multiple named outlets (such as header, body, footer, or custom names).
 *
 * Components:
 * - MultiOutletProvider: Provides context for managing outlet content.
 * - NamedOutlet: Renders content for a specified outlet name.
 * - HeaderOutlet, BodyOutlet, FooterOutlet, BaseOutlet: Convenience components for common outlet names.
 * - useOutlets: Hook to access and manipulate outlet content.
 * - useNamedOutlet, useHeaderOutlet, useBodyOutlet, useFooterOutlet, useBaseOutlet: Hooks for specific outlets.
 *
 * Example usage:
 * <MultiOutletProvider>
 *   <HeaderOutlet fallback={<div>Default Header</div>} />
 *   <BodyOutlet fallback={<div>Default Body</div>} />
 *   <FooterOutlet fallback={<div>Default Footer</div>} />
 * </MultiOutletProvider>
 *
 * Types:
 * - OutletName: string
 * - OutletState: Partial<Record<OutletName, React.ReactNode>>
 */

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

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
  allowNesting?: boolean; // Optional prop to allow nested providers in the future
};


export function MultiOutletProvider({ children }: MultiOutletProviderProps) {
  const [content, setContentState] = useState<OutletState>({});

  // Check for parent context to prevent nesting if allowNesting is not explicitly allowed
  const parentContext = useContext(MultiOutletContext);
  if (parentContext) {
    throw new Error(
      "Nested MultiOutletProvider detected. Pass allowNesting={true} if this is intentional."
    );
  }

  useEffect(() => {
  }, [content]);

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

/////////////////////////
//// Generic Named Outlet

export function NamedOutlet({ name, fallback = null }: MultiOutletProps) {
  const { content } = useOutlets();
  return <>{content[name] ?? fallback}</>;
}
export function useNamedOutlet(name: OutletName) {
  const { content, setContent, clearContent } = useOutlets();
  return {
    content: content[name] ?? null,
    setContent: (value: React.ReactNode) => setContent(name, value),
    clearContent: () => clearContent(name),
  };
}



///////////////////////////////////////////////////
//// Convenience components for common outlet names

//// BaseOutlet
export function BaseOutlet({ fallback = null }: { fallback?: React.ReactNode }) {
  return <NamedOutlet name="base" fallback={fallback} />;
}
export function useBaseOutlet() {
  const { setContent, clearContent } = useOutlets();
  return {
    setBaseContent: (content: React.ReactNode) => setContent("base", content),
    clearBaseContent: () => clearContent("base"),
  };
}


//// Body
export function BodyOutlet({ fallback = null }: { fallback?: React.ReactNode }) {
  return <NamedOutlet name="body" fallback={fallback} />;
}
export function useBodyOutlet() {
  const { setContent, clearContent } = useOutlets();
  return {
    setBodyContent: (content: React.ReactNode) => setContent("body", content),
    clearBodyContent: () => clearContent("body"),
  };
}

//// Header
export function HeaderOutlet({ fallback = null }: { fallback?: React.ReactNode }) {
  return <NamedOutlet name="header" fallback={fallback} />;
}
export function useHeaderOutlet() {
  const { setContent, clearContent } = useOutlets();
  return {
    setHeaderContent: (content: React.ReactNode) => setContent("header", content),
    clearHeaderContent: () => clearContent("header"),
  };
}

//// Footer
export function FooterOutlet({ fallback = null }: { fallback?: React.ReactNode }) {
  return <NamedOutlet name="footer" fallback={fallback} />;
}
export function useFooterOutlet() {
  const { setContent, clearContent } = useOutlets();
  return {
    setFooterContent: (content: React.ReactNode) => setContent("footer", content),
    clearFooterContent: () => clearContent("footer"),
  };
}