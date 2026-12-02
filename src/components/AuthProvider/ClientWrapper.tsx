"use client";

import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import Interno from "@/components/Layout/Interno/Interno";
import Externo from "@/components/Layout/Externo/Externo";
import { InternalLayoutConfig } from "@/types/InternalLayoutConf";
import { RoleProvider } from "@/context/roleContext";
import { useAuth } from "@/components/AuthProvider/AuthProvider";

// Sempre no layout externo (sem cabeçalho/menu do sistema)
const ROTAS_EXTERNAS = ["/login", "/conta/criar-conta", "/conta/recuperar-senha"];
// Públicas: visitante vê o layout externo; usuário logado vê o layout interno
const ROTAS_PUBLICAS_COM_LAYOUT_INTERNO = ["/relatorio-financeiro"];

interface ClientWrapperProps {
  children: ReactNode;
  layoutConfig?: InternalLayoutConfig;
  activeRole?: string;
  userRoles?: string[];
}

export default function ClientWrapper({ children, layoutConfig, activeRole = "", userRoles = [] }: ClientWrapperProps) {
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useAuth();

  const isPublicaComLayoutInterno = ROTAS_PUBLICAS_COM_LAYOUT_INTERNO.includes(pathname);
  // Calculado na renderização (e não em efeito) para não exibir um layout e logo trocar pelo outro
  const isLogin =
    ROTAS_EXTERNAS.includes(pathname) ||
    (isPublicaComLayoutInterno && !isAuthenticated);

  // Aguarda a sessão para saber qual layout usar no relatório público
  if (isPublicaComLayoutInterno && isLoading) return null;

  // Se for a página de login, exibe apenas o children.
  // Caso contrário, exibe o layout Interno com o RoleProvider.
  return isLogin ? (
    <Externo>{children}</Externo>
  ) : (
    <RoleProvider activeRole={activeRole} userRoles={userRoles}>
      <Interno layoutConfig={layoutConfig!}>{children}</Interno>
    </RoleProvider>
  );
}
