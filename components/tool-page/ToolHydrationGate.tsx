'use client';

import { useEffect, useState, type ReactNode } from 'react';

interface ToolHydrationGateProps {
  fallback: ReactNode;
  children: ReactNode;
}

/**
 * Rendering gate for tool workspaces.
 *
 * The server (and the first client render) emits only the no-JS fallback.
 * After hydration the existing interactive operation replaces it, so the
 * static form and the workspace are never mounted at the same time.
 */
export default function ToolHydrationGate({
  fallback,
  children,
}: ToolHydrationGateProps) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  return <>{hydrated ? children : fallback}</>;
}
