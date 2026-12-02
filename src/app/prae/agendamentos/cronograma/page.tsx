"use client";
import withAuthorization from "@/components/AuthProvider/withAuthorization";
import { useAuthService } from "@/app/authentication/auth.hook";
import Cabecalho from "@/components/Layout/Interno/Cabecalho";
import Tabela from "@/app/prae/agendamentos/cronograma/tabela/tabela";
import { generica } from "@/utils/api";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { PessoaSelecionada, TabelaSelecaoPessoa } from "@/components/SelecaoPessoa/SelecaoPessoa";

const estrutura: any = {
  uri: "cronograma",
  cabecalho: {
    titulo: "Cronogramas",
    migalha: [
      { nome: "Home", link: "/home" },
      { nome: "Prae", link: "/prae" },
      { nome: "Cronogramas", link: "/prae/agendamentos/cronograma" },
    ],
  },
  tabela: {
    configuracoes: {
      pesquisar: true,
      cabecalho: true,
      rodape: true,
    },
    botoes: [{ nome: "Adicionar", chave: "adicionar", bloqueado: false }],
    colunas: [
      {
        nome: "Tipo de Atendimento",
        chave: "tipoAtendimento.nome",
        tipo: "texto",
        selectOptions: null,
        sort: false,
        pesquisar: true,
      },
      {
        nome: "Dia de Atendimento",
        chave: "data",
        tipo: "texto",
        selectOptions: null,
        sort: false,
        pesquisar: true,
      },
      {
        nome: "Quantidade de Vagas",
        chave: "vagas",
        tipo: "quantidade",
        selectOptions: null,
        sort: false,
        pesquisar: false,
      },
      {
        nome: "Horários",
        chave: "horarios",
        tipo: "array",
        selectOptions: null,
        sort: false,
        pesquisar: false,
      },
      {
        nome: "ações",
        chave: "acoes",
        tipo: "button",
        selectOptions: null,
        sort: false,
        pesquisar: false,
      },
    ],
    acoes_dropdown: [
      { nome: "Editar", chave: "editar" },
      { nome: "Deletar", chave: "deletar" },
    ],
  },
};

const PageLista = () => {
  const router = useRouter();
  const auth = useAuthService();

  const isProfissional = auth.isProfissional();
  const estruturaPagina: any = {
    ...estrutura,
    cabecalho: isProfissional
      ? estrutura.cabecalho
      : { ...estrutura.cabecalho, titulo: "Cronogramas dos Profissionais" },
    tabela: {
      ...estrutura.tabela,
      botoes: estrutura.tabela.botoes.map((botao: any) => ({ ...botao, oculto: !isProfissional })),
      acoes_dropdown: isProfissional
        ? estrutura.tabela.acoes_dropdown
        : estrutura.tabela.acoes_dropdown.filter((acao: any) => acao.chave !== "editar"),
    },
  };
  const [dados, setDados] = useState<any>({
    content: [],
    totalPages: 0,
    number: 0,
  });
  const [profissionalSelecionado, setProfissionalSelecionado] = useState<any>(null);

  const chamarFuncao = (nomeFuncao = "", valor: any = null) => {
    switch (nomeFuncao) {
      case "pesquisar":
        pesquisarRegistro(valor);
        break;
      case "adicionar":
        if (isProfissional) adicionarRegistro();
        break;
      case "editar":
        if (isProfissional) editarRegistro(valor);
        break;
      case "deletar":
        deletarRegistro(valor);
        break;
      default:
        break;
    }
  };

  const pesquisarRegistro = async (params: any = null, profissional: any = profissionalSelecionado) => {
    if (!isProfissional && !profissional) return;
    try {
      let body = {
        metodo: "get",
        uri: isProfissional ? "/cronograma/profissional" : "/" + estrutura.uri,
        params: {
          ...(params != null ? params : { size: 10, page: 0 }),
          ...(!isProfissional ? { "profissional.id": profissional.id } : {}),
        },
        data: {},
      };

      const response = await generica(body);

      if (response?.data?.errors) {
        toast("Erro. Tente novamente!", { position: "bottom-left" });
      } else if (response?.data?.error) {
        toast(response.data.error.message, { position: "bottom-left" });
      } else if (response?.data) {
        const dadosTransformados = response.data.content.map((item: any) => ({
          ...item,
          modalidade: item.modalidade === "REMOTO" ? "Remoto" : "Presencial",
          horarios: item.vagas.map(
            (vaga: any) => `${vaga.horaInicio} - ${vaga.horaFim}`
          ),
        }));
        setDados({ ...response.data, content: dadosTransformados });
      }
    } catch (error) {
      console.error("Erro ao carregar registros:", error);
    }
  };

  const adicionarRegistro = () => {
    router.push("/prae/agendamentos/cronograma/criar");
  };

  const editarRegistro = (item: any) => {
    router.push("/prae/agendamentos/cronograma/" + item.id);
  };

  const formatarDataBR = (data: string) => {
    if (!data) return "";
    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
  };

  const deletarRegistro = async (item: any) => {
    const confirmacao = await Swal.fire({
      title: `Você deseja deletar o cronograma do dia ${formatarDataBR(
        item.data
      )}?`,
      text: "Essa ação não poderá ser desfeita",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#393C47",
      cancelButtonColor: "#9F2A1A",
      confirmButtonText: "Sim, quero deletar!",
      cancelButtonText: "Cancelar",
      customClass: {
        popup: "my-swal-popup",
        title: "my-swal-title",
        htmlContainer: "my-swal-html",
      },
    });

    if (confirmacao.isConfirmed) {
      try {
        const body = {
          metodo: "delete",
          uri: "/" + estrutura.uri + "/" + item.id,
          params: {},
          data: {},
        };

        const response = await generica(body);

        if (response?.data?.errors) {
          toast.error("Erro. Tente novamente!", { position: "top-left" });
        } else if (response?.data?.error) {
          toast.error(response.data.error.message, { position: "top-left" });
        } else {
          pesquisarRegistro();
          Swal.fire({
            title: "Cronograma deletado com sucesso!",
            icon: "success",
            confirmButtonColor: "#972E3F",
          });
        }
      } catch (error) {
        console.error("Erro ao deletar registro:", error);
        toast.error("Erro ao deletar registro. Tente novamente!", {
          position: "top-left",
        });
      }
    }
  };

  const selecionarProfissional = (profissional: any) => {
    setProfissionalSelecionado(profissional);
    pesquisarRegistro(null, profissional);
  };

  const trocarProfissional = () => {
    setProfissionalSelecionado(null);
    setDados({ content: [], totalPages: 0, number: 0 });
  };

  useEffect(() => {
    if (auth.isLoading) return;
    if (isProfissional) chamarFuncao("pesquisar");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading]);

  return (
    <main className="flex justify-center mx-auto ml-14">
      <div className="w-full max-w-screen-2xl px-4 sm:px-6 md:px-8 lg:px-10 py-6">
        <Cabecalho dados={estruturaPagina.cabecalho} />
        {!isProfissional && !profissionalSelecionado ? (
          <TabelaSelecaoPessoa tipo="profissional" onSelecionar={selecionarProfissional} />
        ) : (
          <>
            {!isProfissional && (
              <PessoaSelecionada
                tipo="profissional"
                pessoa={profissionalSelecionado}
                titulo="Cronogramas do profissional"
                onTrocar={trocarProfissional}
              />
            )}
            <div className="rounded-lg shadow-sm p-4 md:p-6">
              <Tabela
                dados={dados}
                estrutura={estruturaPagina}
                chamarFuncao={chamarFuncao}
              />
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export default withAuthorization(PageLista);
