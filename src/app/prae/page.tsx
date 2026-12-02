"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Person,
  Group,
  Payment,
  CalendarMonth,
  CardGiftcard,
  Assessment,
  Add,
  Speed,
  Info,
  Schedule,
  AccountBalance,
  Assignment,
  PersonAdd,
  Archive,
  AssignmentInd,
  Category,
  DoneAll,
  EventAvailable,
  EventBusy,
  AccountBalanceWallet,
} from "@mui/icons-material";
import Cabecalho from "@/components/Layout/Interno/Cabecalho";
import ModuloCard from "@/components/Layout/Interno/ModuloCard";
import { useAuth } from "@/components/AuthProvider/AuthProvider";
import { useAuthService } from "../authentication/auth.hook";
import { generica } from "@/utils/api";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

export default function PraeHome() {
  const router = useRouter();
  const { session } = useAuth();
  const auth = useAuthService();
  const [isAluno, setisAluno] = useState<boolean>(false);
  const [isProfessor, setisProfessor] = useState<boolean>(false);
  const [isTecnico, setisTecnico] = useState<boolean>(false);
  const [isPraeAccess, setisPraeAccess] = useState<boolean>(false);
  const [isEstudante, setisEstudante] = useState<boolean>(false);
  const [isProfissional, setisProfissional] = useState<boolean>(false);
  const [isGestor, setisGestor] = useState<boolean>(false);

  useEffect(() => {
    if (!auth.isLoading) {
      setisAluno(auth.isAluno());
      setisEstudante(auth.isEstudante());
      setisProfissional(auth.isProfissional());
      setisProfessor(auth.isProfessor());
      setisTecnico(auth.isTecnico());
      setisPraeAccess(auth.isPraeAccess());
      setisGestor(auth.isGestor());
    }
  }, [auth.isAuthenticated, auth.isLoading]);

  useEffect(() => {
    if (isAluno) {
      if (!isEstudante) {
        criarEstudante();
        return;
      }
      buscarEstudanteAtual();
      console.log("DEBUG: Verificando estudante atual");
    }

    if ((isProfessor || isTecnico || isGestor) && !isPraeAccess) {
      redirectNoPraeAccess();
    }

    if ((isProfessor || isTecnico) && !isProfissional && isPraeAccess) {
      criarProfissional();
    }
  }, [isAluno, isProfessor, isTecnico, isProfissional, isPraeAccess, isGestor]);

  const buscarEstudanteAtual = async () => {
    try {
      const body = {
        metodo: "get",
        uri: "/estudantes/current",
        params: {},
      };
      const response = await generica(body);
      if (!response) throw new Error("Resposta inválida do servidor.");
      if (response.status === 404) {
        criarEstudante();
        return;
      }
    } catch (error) {
      console.error("DEBUG: Erro ao localizar registro:", error);
      alert("Erro ao localizar registro. Tente novamente!");
      toast.error("Erro ao localizar registro. Tente novamente!", {
        position: "top-left",
      });
    }
  };

  const redirectNoPraeAccess = () => {
    Swal.fire({
      title: "Acesso não autorizado",
      text:
        "Você não tem permissão para acessar todas as funcionalidades da PRAE. " +
        "Por favor, entre em contato com o administrador do sistema.",
      icon: "error",
      confirmButtonText: "OK",
    }).then(() => {});
  };

  const criarEstudante = async () => {
    Swal.fire({
      title: "Para usar o módulo da PRAE conclua seu cadastro!",
      icon: "warning",
      customClass: {
        popup: "my-swal-popup",
        title: "my-swal-title",
        htmlContainer: "my-swal-html",
      },
    }).then((result) => {
      if (result) {
        router.push("/prae/estudantes/criar");
      }
    });
  };
  const criarProfissional = async () => {
    Swal.fire({
      title: "Para usar o módulo da PRAE conclua seu cadastro!",
      icon: "warning",
      customClass: {
        popup: "my-swal-popup",
        title: "my-swal-title",
        htmlContainer: "my-swal-html",
      },
    }).then((result) => {
      if (result.isConfirmed) {
        router.push("/prae/profissionais/criar");
      }
    });
  };

  const cabecalho = {
    titulo: "PRAE - Pró-Reitoria de Assuntos Estudantis",
    migalha: [
      { nome: "Início", link: "/home" },
      { nome: "PRAE", link: "/prae" },
    ],
  };

  // Perfis (papéis do front): administrador, gestor, tecnico (= profissional) e aluno (= estudante).
  // Cada item só aparece para os perfis que o backend autoriza a usar a funcionalidade.
  const todosModulos = [
    // ── Gestor e administrador ──
    {
      id: "estudantes",
      titulo: "Estudantes",
      descricao: "Consulte os estudantes cadastrados",
      icone: <Person className="w-8 h-8" />,
      rota: "/prae/estudantes",
      cor: "bg-blue-500",
      corHover: "hover:bg-blue-600",
      disponivel: true,
      roles: ["administrador", "gestor", "tecnico"],
    },
    {
      id: "profissionais",
      titulo: "Profissionais",
      descricao: "Gerencie os profissionais da PRAE",
      icone: <Group className="w-8 h-8" />,
      rota: "/prae/profissionais",
      cor: "bg-green-500",
      corHover: "hover:bg-green-600",
      disponivel: true,
      roles: ["administrador", "gestor"],
    },
    {
      id: "beneficios",
      titulo: "Beneficiários",
      descricao: "Gerencie os benefícios concedidos",
      icone: <CardGiftcard className="w-8 h-8" />,
      rota: "/prae/beneficios/beneficios",
      cor: "bg-purple-500",
      corHover: "hover:bg-purple-600",
      disponivel: true,
      roles: ["administrador", "gestor"],
    },
    {
      id: "tipos-beneficios",
      titulo: "Tipos de Benefícios",
      descricao: "Gerencie os tipos de benefícios",
      icone: <Assignment className="w-8 h-8" />,
      rota: "/prae/beneficios/tipos",
      cor: "bg-orange-500",
      corHover: "hover:bg-orange-600",
      disponivel: true,
      roles: ["administrador", "gestor"],
    },
    {
      id: "beneficios-inativos",
      titulo: "Benefícios Inativos",
      descricao: "Consulte os benefícios encerrados ou cancelados",
      icone: <Archive className="w-8 h-8" />,
      rota: "/prae/beneficios/beneficios-inativos",
      cor: "bg-gray-500",
      corHover: "hover:bg-gray-600",
      disponivel: true,
      roles: ["administrador", "gestor"],
    },
    {
      id: "folha-pagamento",
      titulo: "Folha de Pagamento",
      descricao: "Registre os pagamentos pendentes do mês",
      icone: <Payment className="w-8 h-8" />,
      rota: "/prae/pagamentos/folha-pagamento",
      cor: "bg-teal-500",
      corHover: "hover:bg-teal-600",
      disponivel: true,
      roles: ["administrador", "gestor"],
    },
    {
      id: "beneficiarios-pagos",
      titulo: "Beneficiários Pagos",
      descricao: "Consulte os pagamentos já registrados",
      icone: <DoneAll className="w-8 h-8" />,
      rota: "/prae/pagamentos/beneficiarios-pagos",
      cor: "bg-emerald-500",
      corHover: "hover:bg-emerald-600",
      disponivel: true,
      roles: ["administrador", "gestor"],
    },
    // ── Profissional ──
    {
      id: "meu-cadastro-profissional",
      titulo: "Meu Cadastro",
      descricao: "Visualize e atualize seus dados profissionais",
      icone: <AssignmentInd className="w-8 h-8" />,
      rota: "/prae/profissionais/atual",
      cor: "bg-blue-500",
      corHover: "hover:bg-blue-600",
      disponivel: true,
      roles: ["tecnico"],
    },
    {
      id: "agendamentos-tipo",
      titulo: "Tipos de Atendimento",
      descricao: "Gerencie seus tipos de atendimento",
      icone: <Category className="w-8 h-8" />,
      rota: "/prae/agendamentos/tipo",
      cor: "bg-red-500",
      corHover: "hover:bg-red-600",
      disponivel: true,
      roles: ["tecnico"],
    },
    {
      id: "agendamentos-cronograma",
      titulo: "Cronograma de Atendimentos",
      descricao: "Gerencie seus dias e horários de atendimento",
      icone: <Schedule className="w-8 h-8" />,
      rota: "/prae/agendamentos/cronograma",
      cor: "bg-indigo-500",
      corHover: "hover:bg-indigo-600",
      disponivel: true,
      roles: ["tecnico"],
    },
    // ── Estudante ──
    {
      id: "meu-cadastro-estudante",
      titulo: "Meu Cadastro",
      descricao: "Visualize e atualize seus dados",
      icone: <AssignmentInd className="w-8 h-8" />,
      rota: "/prae/estudantes/atual",
      cor: "bg-blue-500",
      corHover: "hover:bg-blue-600",
      disponivel: true,
      roles: ["aluno"],
    },
    {
      id: "calendario",
      titulo: "Agendar Atendimento",
      descricao: "Consulte os horários disponíveis e agende",
      icone: <CalendarMonth className="w-8 h-8" />,
      rota: "/prae/agendamentos/calendario",
      cor: "bg-indigo-500",
      corHover: "hover:bg-indigo-600",
      disponivel: true,
      roles: ["aluno"],
    },
    // ── Estudante e profissional ──
    {
      id: "meus-agendamentos",
      titulo: "Meus Agendamentos",
      descricao: "Acompanhe seus atendimentos agendados",
      icone: <EventAvailable className="w-8 h-8" />,
      rota: "/prae/agendamentos/calendario/meus-agendamentos",
      cor: "bg-cyan-500",
      corHover: "hover:bg-cyan-600",
      disponivel: true,
      roles: ["aluno", "tecnico"],
    },
    {
      id: "meus-cancelamentos",
      titulo: "Meus Cancelamentos",
      descricao: "Consulte os atendimentos cancelados",
      icone: <EventBusy className="w-8 h-8" />,
      rota: "/prae/agendamentos/calendario/meus-cancelamentos",
      cor: "bg-rose-500",
      corHover: "hover:bg-rose-600",
      disponivel: true,
      roles: ["aluno", "tecnico"],
    },
  ];

  const todasAcoesRapidas = [
    // ── Gestor e administrador ──
    {
      id: "novo-beneficiario",
      titulo: "Novo Beneficiário",
      descricao: "Conceder um benefício a um estudante",
      icone: <PersonAdd className="w-8 h-8" />,
      rota: "/prae/beneficios/beneficios/criar",
      cor: "bg-purple-600",
      corHover: "hover:bg-purple-700",
      disponivel: true,
      roles: ["administrador", "gestor"],
    },
    {
      id: "novo-profissional",
      titulo: "Novo Profissional",
      descricao: "Cadastrar um novo profissional da PRAE",
      icone: <PersonAdd className="w-8 h-8" />,
      rota: "/prae/profissionais/criar",
      cor: "bg-green-600",
      corHover: "hover:bg-green-700",
      disponivel: true,
      roles: ["administrador", "gestor"],
    },
    {
      id: "credores",
      titulo: "Credores",
      descricao: "Estudantes com benefícios ativos e dados bancários",
      icone: <AccountBalance className="w-8 h-8" />,
      rota: "/prae/pagamentos/credores",
      cor: "bg-blue-600",
      corHover: "hover:bg-blue-700",
      disponivel: true,
      roles: ["administrador", "gestor"],
    },
    {
      id: "relatorio-financeiro",
      titulo: "Relatório Financeiro",
      descricao: "Indicadores da assistência estudantil",
      icone: <Assessment className="w-8 h-8" />,
      rota: "/relatorio-financeiro",
      cor: "bg-emerald-500",
      corHover: "hover:bg-emerald-600",
      disponivel: true,
      roles: ["administrador", "gestor", "tecnico", "aluno"],
    },
    // ── Profissional ──
    {
      id: "novo-tipo-atendimento",
      titulo: "Novo Tipo de Atendimento",
      descricao: "Cadastrar um tipo de atendimento",
      icone: <Add className="w-8 h-8" />,
      rota: "/prae/agendamentos/tipo/criar",
      cor: "bg-red-600",
      corHover: "hover:bg-red-700",
      disponivel: true,
      roles: ["tecnico"],
    },
    {
      id: "novo-cronograma",
      titulo: "Novo Cronograma",
      descricao: "Abrir dias e horários de atendimento",
      icone: <Add className="w-8 h-8" />,
      rota: "/prae/agendamentos/cronograma/criar",
      cor: "bg-indigo-600",
      corHover: "hover:bg-indigo-700",
      disponivel: true,
      roles: ["tecnico"],
    },
    // ── Estudante ──
    {
      id: "meus-recebimentos",
      titulo: "Meus Recebimentos",
      descricao: "Visualizar meus recebimentos",
      icone: <AccountBalanceWallet className="w-8 h-8" />,
      rota: "/prae/pagamentos/meus-recebimentos",
      cor: "bg-teal-500",
      corHover: "hover:bg-teal-600",
      disponivel: true,
      roles: ["aluno"],
    },
  ];

  // Helper para verificar se o usuário tem uma role específica
  const hasRole = (requiredRoles: string[]) => {
    if (!session?.roles || session.roles.length === 0) return false;
    return requiredRoles.some((role) =>
      session.roles.some(
        (userRole) => userRole.toLowerCase() === role.toLowerCase()
      )
    );
  };

  // Filtrar módulos baseado nas roles do usuário
  const modulos = useMemo(() => {
    return todosModulos.filter((modulo) => hasRole(modulo.roles));
  }, [session?.roles]);

  // Filtrar ações rápidas baseado nas roles do usuário
  const acoesRapidas = useMemo(() => {
    return todasAcoesRapidas.filter((acao) => hasRole(acao.roles));
  }, [session?.roles]);

  const handleModuloClick = (modulo: any) => {
    if (modulo.disponivel) {
      router.push(modulo.rota);
    }
  };

  const handleAcaoRapidaClick = (acao: any) => {
    if (acao.disponivel) {
      router.push(acao.rota);
    }
  };
  useEffect(() => {
    // Se já houver efrotas_authenticated_user no localStorage, redireciona para dashboard
    const authDataStr = localStorage.getItem("efrotas_authenticated_user");
    if (authDataStr) {
      try {
        const authData = JSON.parse(authDataStr);
        if (authData.usuarioRole) {
          //router.push("/");
          return;
        }
      } catch (error) {
        console.error("Erro ao parsear authData:", error);
      }
    }
  }, [router]);

  return (
    <main className="flex flex-wrap justify-center mx-auto">
      <div className="w-full sm:w-11/12 2xl:w-10/12 p-4 sm:p-6 md:p-8 lg:p-12 xl:p-16 2xl:p-20 pt-7 md:pt-8 md:pb-8">
        <Cabecalho dados={cabecalho} />

        {/* SEÇÃO DE MÓDULOS */}
        {modulos.length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
              Módulos Disponíveis
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {modulos.map((modulo) => (
                <ModuloCard
                  key={modulo.id}
                  modulo={modulo}
                  onClick={() => handleModuloClick(modulo)}
                />
              ))}
            </div>
          </div>
        )}

        {/* SEÇÃO DE AÇÕES RÁPIDAS */}
        {acoesRapidas.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center mb-6">
              <Speed className="w-6 h-6 text-primary-600 mr-2" />
              <h2 className="text-2xl font-semibold text-gray-800">
                Ações Rápidas
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {acoesRapidas.map((acao) => (
                <ModuloCard
                  key={acao.id}
                  modulo={acao}
                  onClick={() => handleAcaoRapidaClick(acao)}
                />
              ))}
            </div>
          </div>
        )}

        {/* MENSAGEM QUANDO NÃO HÁ MÓDULOS DISPONÍVEIS */}
        {modulos.length === 0 && acoesRapidas.length === 0 && (
          <div className="mt-8 text-center py-12">
            <Info className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              Nenhum módulo disponível
            </h3>
            <p className="text-gray-500">
              Você não possui permissões para acessar os módulos da PRAE.
            </p>
          </div>
        )}

        {/* RODAPÉ SOBRE PRAE */}
        <div className="mt-12 bg-primary-50 rounded-lg p-6 border border-primary-200">
          <div className="flex items-center mb-3">
            <Info className="w-5 h-5 text-primary-700 mr-2" />
            <h3 className="text-lg font-semibold text-primary-700">
              Sobre a PRAE
            </h3>
          </div>
          <p className="text-primary-700 text-sm leading-relaxed">
            A Pró-Reitoria de Assuntos Estudantis (PRAE) tem como objetivo
            promover a permanência estudantil através de políticas de
            assistência estudantil, gerenciando benefícios, pagamentos,
            agendamentos e o acompanhamento dos estudantes em sua jornada
            acadêmica.{" "}
          </p>
        </div>
      </div>
    </main>
  );
}
