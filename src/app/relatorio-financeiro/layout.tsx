'use client';

import React from "react";
import ClientWrapper from "@/components/AuthProvider/ClientWrapper";
import { useAuth } from "@/components/AuthProvider/AuthProvider";
import { usePraeLayoutConfig } from "@/app/prae/usePraeLayoutConfig";

/**
 * Relatório financeiro é público: o visitante vê o layout externo (definido no ClientWrapper raiz).
 * Usuário logado vê o layout da PRAE, com o menu lateral, como nas demais páginas da PRAE.
 */
export default function RelatorioFinanceiroLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const layoutConfig = usePraeLayoutConfig();

  if (!isAuthenticated) return <>{children}</>;

  return <ClientWrapper layoutConfig={layoutConfig}>{children}</ClientWrapper>;
}
