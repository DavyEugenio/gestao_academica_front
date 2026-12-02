'use client';

import React from "react";
import { useAuthService } from "@/app/authentication/auth.hook";
import {
  School, PendingActions, Groups2, AccountCircleOutlined,
  CalendarMonth, EventNote, Schedule, Payment, VolunteerActivism,
  AccountBalance, Diversity3, Home, BusinessCenter,
  DoneAll,
  AccountBalanceWallet,
  Assessment,
  EventAvailable,
  EventBusy,
  Category,
  Work
} from "@mui/icons-material";
import { InternalLayoutConfig } from "@/types/InternalLayoutConf";

/**
 * Configuração do layout da PRAE (cabeçalho e menu lateral).
 * Usada pelo layout da PRAE e pelo relatório financeiro quando o usuário está logado,
 * para que a página pública mantenha o menu da PRAE.
 */
export function usePraeLayoutConfig(): InternalLayoutConfig {
  const auth = useAuthService();
  const isAluno = auth.isAluno();
  const isPraeAccess = auth.isPraeAccess() ||auth.isEstudante();

  const layoutConfig: InternalLayoutConfig = {
    header: {
      logo: {
        url: "/assets/SGU.png",
        width: 40,
        height: 40,
        alt: "Logo Auth",
        position: "left",
      },
      title: "PRAE",
      userActions: [
        {
          label: "Minha conta",
          route: "/conta/perfil",
          icon: <AccountCircleOutlined fontSize="small" className="text-white" />,
        },
        {
          label: "Sair",
          route: "/conta/sair",
          icon: <PendingActions fontSize="small" className="text-white" />,
        },
      ],
    },
    sidebar: {
      logo: {
        url: "",
        width: 32,
        height: 32,
        text: "",
      },
      menuItems: [
        {
          label: "Início",
          route: "/home",
          icon: <Home fontSize="small" className="text-white" />,
          roles: ["administrador"],
        },
        {
          label: "Início",
          route: "/prae",
          icon: <Home fontSize="small" className="text-white" />,
          roles: ["gestor", "tecnico", "aluno", "visitante", "professor"],
        },
        {
          label: "Gerenciar Estudantes",
          route: "/prae/estudantes",
          icon: <School fontSize="small" className="text-white" />,
          roles: isPraeAccess ? ["gestor", "administrador"] : [""],
        },
        {
          label: "Gerenciar Profissionais",
          route: "/prae/profissionais",
          icon: <Groups2 fontSize="small" className="text-white" />,
          roles: isPraeAccess ? ["gestor", "administrador"] : [""],
        },
        {
          label: "Meu Cadastro",
          route: "/prae/estudantes/atual",
          icon: <School fontSize="small" className="text-white" />,
          roles: isPraeAccess ? ["aluno"] : [""],
        },

        {
          label: "Meu Cadastro",
          route: "/prae/profissionais/atual",
          icon: <Work fontSize="small" className="text-white" />,
          roles: isPraeAccess ? ["tecnico", "professor"] : [""],
        },
        {
          label: "Gerenciar Benefícios",
          route: "/prae/beneficios",
          icon: <VolunteerActivism fontSize="small" className="text-white" />,
          roles: isPraeAccess ? ["gestor", "administrador"] : [""],
          subItems: [
            {
              label: "Tipos",
              route: "/prae/beneficios/tipos",
              icon: <VolunteerActivism fontSize="small" className="text-white" />,
            },
            {
              label: "Beneficiários",
              route: "/prae/beneficios/beneficios",
              icon: <VolunteerActivism fontSize="small" className="text-white" />,
            },
            {
              label: "Benefícios Inativos",
              route: "/prae/beneficios/beneficios-inativos",
              icon: <VolunteerActivism fontSize="small" className="text-white" />,
            }
          ],
        },
        {
          label: isAluno ? "Pagamentos" : "Gerenciar Pagamentos",
          route: "/prae/pagamentos",
          icon: <Payment fontSize="small" className="text-white" />,
          roles: isPraeAccess ? ["gestor", "administrador", "aluno"] : [""],
          subItems: [
            {
              label: "Folha de pagamento",
              route: "/prae/pagamentos/folha-pagamento",
              icon: <PendingActions fontSize="small" className="text-white" />,
              roles: isPraeAccess ? ["gestor", "administrador"] : [""],
            },
            {
              label: "Credores",
              route: "/prae/pagamentos/credores",
              icon: <AccountBalance fontSize="small" className="text-white" />,
              roles: isPraeAccess ? ["gestor", "administrador"] : [""],
            },
            {
              label: "Beneficiários Pagos",
              route: "/prae/pagamentos/beneficiarios-pagos",
              icon: <DoneAll fontSize="small" className="text-white" />,
              roles: isPraeAccess ? ["gestor", "administrador"] : [""],
            },
            {
              label: "Meus Recebimentos",
              route: "/prae/pagamentos/meus-recebimentos",
              icon: <AccountBalanceWallet fontSize="small" className="text-white" />,
              roles: isPraeAccess ? ["aluno"] : [""],
            },
             {
              label: "Relatório Financeiro",
              route: "/relatorio-financeiro",
              icon: <Assessment fontSize="small" className="text-white" />,
            }, 
          ],
        },
        {
          label: isAluno ? "Agendamentos" : "Gerenciar Agendamentos",
          route: "/prae/agendamentos",
          icon: <EventNote fontSize="small" className="text-white" />,
          roles: isPraeAccess ? ["gestor", "Tecnico", "Professor", "aluno"] : [""],
          subItems: [
            {
              label: "Tipo de Atendimento",
              route: "/prae/agendamentos/tipo",
              icon: <Category fontSize="small" className="text-white" />, // Ícone para categorias/tipos
              roles: isPraeAccess ? ["tecnico", "professor"] : [""],
            },
            {
              label: "Gerenciar Cronograma",
              route: "/prae/agendamentos/cronograma",
              icon: <Schedule fontSize="small" className="text-white" />, // Ícone de cronograma
              roles: isPraeAccess ? ["tecnico", "professor"] : [""],
            },
            {
              label: "Calendário de Agendamentos",
              route: "/prae/agendamentos/calendario",
              icon: <CalendarMonth fontSize="small" className="text-white" />, // Ícone de calendário
              roles: ["aluno"],
            },
            {
              label: "Meus Agendamentos",
              route: "/prae/agendamentos/calendario/meus-agendamentos",
              icon: <EventAvailable fontSize="small" className="text-white" />, // Ícone para eventos confirmados
              roles: isPraeAccess ? ["Tecnico", "Professor", "aluno"] : ["aluno"],
            },
            {
              label: "Agendamentos por Estudante",
              route: "/prae/agendamentos/calendario/agendamentos-por-aluno",
              icon: <School fontSize="small" className="text-white" />,
              roles: isPraeAccess ? ["gestor"] : [""],
            },
            {
              label: "Agendamentos por Profissional",
              route: "/prae/agendamentos/calendario/agendamentos-por-profissional",
              icon: <Work fontSize="small" className="text-white" />,
              roles: isPraeAccess ? ["gestor"] : [""],
            },
            {
              label: "Cronogramas dos Profissionais",
              route: "/prae/agendamentos/cronograma",
              icon: <Schedule fontSize="small" className="text-white" />,
              roles: isPraeAccess ? ["gestor"] : [""],
            },/*
            {
              label: "Todos Agendamentos",
              route: "/prae/agendamentos/calendario/todos-agendamentos",
              icon: <EventAvailable fontSize="small" className="text-white" />, // Ícone para eventos confirmados
              roles: isPraeAccess ? ["gestor"] : [],
            },*/
            {
              label: "Meus Cancelamentos",
              route: "/prae/agendamentos/calendario/meus-cancelamentos",
              icon: <EventBusy fontSize="small" className="text-white" />, // Ícone para eventos cancelados
              roles: isPraeAccess ? ["Tecnico", "Professor", "aluno"] : ["aluno"],
            },
          ]
        }
      ],
    },
  };

  return layoutConfig;
}
