"use client"
import { useAuthService } from '@/app/authentication/auth.hook';
import withAuthorization from '@/components/AuthProvider/withAuthorization';
import Cabecalho from '@/components/Layout/Interno/Cabecalho';
import Tabela from '@/components/Tabela/Estrutura';
import { generica } from '@/utils/api';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';

const estrutura: any = {

  uri: "gestor", //caminho base

  cabecalho: { //cabecalho da pagina
    titulo: "Gestores",
    migalha: [
      { nome: 'Home', link: '/home' },
      { nome: 'Gestão de Acesso', link: '/gestao-acesso' },
      { nome: 'Gestores', link: '/gestao-acesso/gestores' },
    ]
  },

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
      { nome: "E-mail", chave: "email", tipo: "texto", selectOptions: null, sort: false, pesquisar: true },
      { nome: "Siape", chave: "siape", tipo: "texto", selectOptions: null, sort: false, pesquisar: true },
      { nome: "ações", chave: "acoes", tipo: "button", selectOptions: null, sort: false, pesquisar: false },
    ],
    acoes_dropdown: [
      { nome: 'Visualizar', chave: 'visualizar' },
      { nome: 'Desativar', chave: 'deletar' },
    ]
  }

}

const PageLista = () => {
  const router = useRouter();
  const auth = useAuthService();
  const [dados, setDados] = useState<any>({ content: [] });

  const chamarFuncao = (nomeFuncao = "", valor: any = null) => {
    switch (nomeFuncao) {
      case 'pesquisar':
        pesquisarRegistro(valor);
        break;
      case 'adicionar':
        router.push('/gestao-acesso/gestores/criar');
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
  // Função para carregar os dados (GET /gestor: paginado, exclusivo para ADMINISTRADOR)
  const pesquisarRegistro = async (params = null) => {
    try {
      let body = {
        metodo: 'get',
        uri: '/' + estrutura.uri,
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
    router.push('/gestao-acesso/gestores/' + item.id);
  };

  // Função que desativa um registro (DELETE /usuario/{id}: exclusão lógica + remoção no Keycloak)
  const deletarRegistro = async (item: any) => {
    const confirmacao = await Swal.fire({
      title: `Você deseja desativar o gestor ${item.nome}?`,
      text: "O gestor perderá o acesso ao sistema. Essa ação não poderá ser desfeita",
      icon: "warning",
      showCancelButton: true,

      // Ajuste as cores conforme seu tema
      confirmButtonColor: "#1A759F",
      cancelButtonColor: "#9F2A1A",

      confirmButtonText: "Sim, quero desativar!",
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
          uri: '/usuario/' + item.id,
          params: {},
          data: {}
        };

        const response = await generica(body);

        if (!response || response.status < 200 || response.status >= 300) {
          return; // generica já exibe o erro
        }
        pesquisarRegistro();
        Swal.fire({
          title: "Gestor desativado com sucesso!",
          icon: "success"
        });
      } catch (error) {
        console.error('Erro ao desativar registro:', error);
        toast.error("Erro ao desativar registro. Tente novamente!", { position: "top-left" });
      }
    }
  };

  useEffect(() => {
    if (auth.isLoading) return;
    if (!auth.isAdmin()) {
      toast.error("Apenas administradores podem gerenciar gestores.", { position: "top-left" });
      router.push('/gestao-acesso');
      return;
    }
    chamarFuncao('pesquisar', null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading]);

  if (auth.isLoading || !auth.isAdmin()) return null;

  return (
    <main className="flex flex-wrap justify-center mx-auto">
      <div className="w-full sm:w-11/12 2xl:w-10/12 p-4 sm:p-6 md:p-8 lg:p-12 :p-16 2xl:p-20 pt-7 md:pt-8 md:pb-8 ">
        <Cabecalho dados={estrutura.cabecalho} />
        <Tabela
          dados={dados}
          estrutura={estrutura}
          chamarFuncao={chamarFuncao}
        />
      </div>
    </main>

  );
};

export default withAuthorization(PageLista);
