import React from "react";
import { Metadata } from "next";
import ClientWrapper from "@/components/AuthProvider/ClientWrapper";
import { School, PendingActions, Groups2, Diversity3, AccountCircleOutlined, House, Book, Summarize, HowToReg, AssignmentInd, ManageAccounts, Badge } from "@mui/icons-material";
import { InternalLayoutConfig } from "@/types/InternalLayoutConf";


export const metadata: Metadata = {
  title: "Gestão de Acesso",
  description: "Modulo de Gestão de Acesso",
  icons: {
    icon: "/assets/crosshairs-gps.png",
  },
};



export default function EfrotasLayout({ children }: { children: React.ReactNode }) {
  // config/authLayoutConfig.tsx

  const authLayoutConfig: InternalLayoutConfig = {
    header: {
      logo: {
        url: "/assets/SGU.png",
        width: 30,
        height: 30,
        alt: "Logo Auth",
      },
      title: "Gestão de Acesso",
      userActions: [
        {
          label: "Minha conta",
          route: "/conta/perfil",
          icon: <AccountCircleOutlined fontSize="small" />,
        },
        {
          label: "Sair",
          route: "/conta/sair",
          icon: <PendingActions fontSize="small" />,
        },
      ],
    },
    sidebar: {
      logo: {
        url: "/assets/LogoUfape.svg",
        width: 35,
        height: 35,
        text: "SGU",
      },
      menuItems: [
        {
          label: "Início",
          route: "/home",
          icon: <House fontSize="small" className="text-white" />,
          roles: ["administrador", "gestor", "tecnico", "professor", "aluno", "visitante"],
        },
        {
          label: "Cursos",
          route: "/gestao-acesso/cursos",
          icon: <Book fontSize="small" className="text-white" />,
          roles: ["administrador", "gestor"],
        },
        {
          label: "Usuários",
          route: "/gestao-acesso/usuarios",
          icon: <Groups2 fontSize="small" className="text-white" />,
          roles: ["administrador"],
        },
        {
          label: "Gestores",
          route: "/gestao-acesso/gestores",
          icon: <ManageAccounts fontSize="small" className="text-white" />,
          roles: ["administrador"],
        },
        {
          label: "Profissionais",
          route: "/gestao-acesso/profissionais",
          icon: <Badge fontSize="small" className="text-white" />,
          roles: ["administrador"],
        },
        {
          label: "Tipo de Etnia",
          route: "/gestao-acesso/etnia",
          icon: <Diversity3 fontSize="small" className="text-white" />,
          roles: ["administrador", "gestor"],
        },
      ],
    },
  };
  return (
    <ClientWrapper layoutConfig={authLayoutConfig}>{children}</ClientWrapper>
  )
}
