"use client"
import { useAuthService } from '@/app/authentication/auth.hook';
import withAuthorization from '@/components/AuthProvider/withAuthorization';
import Cabecalho from '@/components/Layout/Interno/Cabecalho';
import Tabela from '@/components/Tabela/Estrutura';
import { generica } from '@/utils/api';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';

const estrutura: any = {

  uri: "profissional", //caminho base

  tabela: {
    configuracoes: {
      pesquisar: true,//campo pesquisar nas colunas (booleano)
      cabecalho: true,//cabecalho da tabela (booleano)
      rodape: true,//rodape da tabela (booleano)
    },
    botoes: [
      { nome: 'Adicionar', chave: 'adicionar', bloqueado: false },
    ],
    colunas: [ //colunas da tabela
      { nome: "Nome", chave: "nome", tipo: "texto", selectOptions: null, sort: false, pesquisar: true },
      { nome: "Siape", chave: "siape", tipo: "texto", selectOptions: null, sort: false, pesquisar: true },
      { nome: "Especialidade", chave: "especialidade", tipo: "texto", selectOptions: null, sort: false, pesquisar: true },
      { nome: "ações", chave: "acoes", tipo: "button", selectOptions: null, sort: false, pesquisar: false },
    ],
    acoes_dropdown: [
      { nome: 'Visualizar', chave: 'visualizar' },
      { nome: 'Deletar', chave: 'deletar' },
    ]
  }

}

/**
 * Lista de profissionais, exibida em dois módulos:
 * - /prae/profissionais           → área da PRAE
 * - /gestao-acesso/profissionais  → Gestão de Acesso (somente administrador)
 * Rotas e migalha seguem o módulo em que a página foi aberta.
 */
const PageLista = () => {
  const router = useRouter();
  const pathname = usePathname();
  const auth = useAuthService();
  const [dados, setDados] = useState<any>({ content: [] });

  const naGestaoAcesso = pathname.startsWith('/gestao-acesso');
  const rotaBase = naGestaoAcesso ? '/gestao-acesso/profissionais' : '/prae/profissionais';
  const cabecalho = {
    titulo: "Profissionais",
    migalha: [
      { nome: 'Home', link: '/home' },
      naGestaoAcesso ? { nome: 'Gestão de Acesso', link: '/gestao-acesso' } : { nome: 'Prae', link: '/prae' },
      { nome: 'Profissionais', link: rotaBase },
    ]
  };

  // Cadastro (POST /usuario/profissional) e exclusão de outros profissionais são restritos a GESTOR e ADMINISTRADOR
  const isGestorOuAdmin = auth.isGestor() || auth.isAdmin();
  const estruturaPagina: any = {
    ...estrutura,
    tabela: {
      ...estrutura.tabela,
      botoes: estrutura.tabela.botoes.map((botao: any) => ({ ...botao, oculto: !isGestorOuAdmin })),
      acoes_dropdown: isGestorOuAdmin
        ? estrutura.tabela.acoes_dropdown
        : estrutura.tabela.acoes_dropdown.filter((acao: any) => acao.chave !== 'deletar'),
    },
  };

  const chamarFuncao = (nomeFuncao = "", valor: any = null) => {
    switch (nomeFuncao) {
      case 'pesquisar':
        pesquisarRegistro(valor);
        break;
      case 'adicionar':
        if (isGestorOuAdmin) router.push(rotaBase + '/criar');
        break;
      case 'visualizar':
        visualizarRegistro(valor);
        break;
      case 'deletar':
        deletarRegistro(valor);
        break;
      default:
        break;
    }
  }
  // Função para carregar os dados
  const pesquisarRegistro = async (params = null) => {
    try {
      let body = {
        metodo: 'get',
        uri: '/' + estrutura.uri,
        //+ '/page',
        params: params != null ? params : { size: 10, page: 0 },
        data: {}
      }
      const response = await generica(body);
      //tratamento dos erros
      if (response && response.data.errors != undefined) {
        toast("Erro. Tente novamente!", { position: "bottom-left" });
      } else if (response && response.data.error != undefined) {
        toast(response.data.error.message, { position: "bottom-left" });
      } else {
        if (response && response.data) {
          setDados(response.data);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar registros:', error);
    }
  };

  // Função que visualiza um registro
  const visualizarRegistro = (item: any) => {
    router.push(rotaBase + '/' + item.id);
  };

  // Função que deleta um registro
  const deletarRegistro = async (item: any) => {
    const confirmacao = await Swal.fire({
      title: `Você deseja deletar o profissional ${item.nome}?`,
      text: "Essa ação não poderá ser desfeita",
      icon: "warning",
      showCancelButton: true,

      // Ajuste as cores conforme seu tema
      confirmButtonColor: "#1A759F",
      cancelButtonColor: "#9F2A1A",

      confirmButtonText: "Sim, quero deletar!",
      cancelButtonText: "Cancelar",

      // Classes personalizadas
      customClass: {
        popup: "my-swal-popup",
        title: "my-swal-title",
        htmlContainer: "my-swal-html",
      },
    });


    if (confirmacao.isConfirmed) {
      try {
        const body = {
          metodo: 'delete',
          uri: '/' + estrutura.uri + '/' + item.id,
          params: {},
          data: {}
        };

        const response = await generica(body);

        if (response && response.data && response.data.errors) {
          toast.error("Erro. Tente novamente!", { position: "top-left" });
        } else if (response && response.data && response.data.error) {
          toast.error(response.data.error.message, { position: "top-left" });
        } else {
          pesquisarRegistro();
          Swal.fire({
            title: "Profissional excluído com sucesso!",
            icon: "success"
          });
        }
      } catch (error) {
        console.error('Erro ao deletar registro:', error);
        toast.error("Erro ao deletar registro. Tente novamente!", { position: "top-left" });
      }
    }
  };

  useEffect(() => {
    if (auth.isLoading) return;
    // Em Gestão de Acesso, a gestão de profissionais é do administrador
    if (naGestaoAcesso && !auth.isAdmin()) {
      router.replace('/prae/profissionais');
      return;
    }
    chamarFuncao('pesquisar', null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading]);

  return (
    <main className="flex flex-wrap justify-center mx-auto">
      <div className="w-full sm:w-11/12 2xl:w-10/12 p-4 sm:p-6 md:p-8 lg:p-12 :p-16 2xl:p-20 pt-7 md:pt-8 md:pb-8 ">
        <Cabecalho dados={cabecalho} />
        <Tabela
          dados={dados}
          estrutura={estruturaPagina}
          chamarFuncao={chamarFuncao}
        />
      </div>
    </main>

  );
};

export default withAuthorization(PageLista);