"use client"
import withAuthorization from '@/components/AuthProvider/withAuthorization';
import Cabecalho from '@/components/Layout/Interno/Cabecalho';
import Tabela from '@/components/Tabela/Estrutura';
import { generica } from '@/utils/api';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import aplicarMascara from '@/utils/mascaras';
import { toast } from 'react-toastify';

// Rótulos do enum MotivoEncerramento (mesmos textos do formulário do benefício)
const motivosEncerramento: Record<string, string> = {
  CONCLUSAO_BENEFICIO: "Conclusão do benefício",
  CONCLUSAO_CURSO: "Conclusão do curso",
  MIGRACAO_OUTRO_BENEFICIO: "Migração para outro benefício",
  TRANCAMENTO_MATRICULA: "Trancamento de matrícula",
  DESISTENCIA_CURSO: "Desistência do curso",
  REPROVACAO_POR_FALTA: "Reprovação por falta",
  RENDIMENTO_INSUFICIENTE: "Rendimento insuficiente",
  OMISSAO_DADOS: "Omissão de dados",
  OUTRO: "Outro",
};

const estrutura: any = {

  uri: "beneficio/inativos", //caminho base

  cabecalho: { //cabecalho da pagina
    titulo: "Benefícios Inativos",
    migalha: [
      { nome: 'Home', link: '/home' },
      { nome: 'Prae', link: '/prae' },
      { nome: 'Benefícios Inativos', link: '/prae/beneficios/beneficios-inativos' },
    ]
  },

  tabela: {
    configuracoes: {
      pesquisar: true,//campo pesquisar nas colunas (booleano)
      cabecalho: true,//cabecalho da tabela (booleano)
      rodape: true,//rodape da tabela (booleano)
    },
    botoes: [],
    colunas: [ //colunas da tabela
      { nome: "Beneficiário", chave:"estudantes.nome", tipo: "texto", selectOptions: null, sort: false, pesquisar: true },
      { nome: "CPF", chave:"estudantes.cpf", tipo: "texto", selectOptions: null, sort: false, pesquisar: true },
      { nome: "Tipo", chave: "tipoBeneficio.tipo", tipo: "texto", selectOptions: null, sort: false, pesquisar: false },
      { nome: "Valor", chave: "tipoBeneficio.valorBeneficio", tipo: "texto", selectOptions: null, sort: false, pesquisar: false },
      { nome: "Natureza", chave: "tipoBeneficio.naturezaBeneficio", tipo: "texto", selectOptions: null, sort: false, pesquisar: false },
      { nome: "Início do Benefício", chave: "inicioBeneficio", tipo: "texto", selectOptions: null, sort: false, pesquisar: false },
      { nome: "Final do Benefício", chave: "fimBeneficio", tipo: "texto", selectOptions: null, sort: false, pesquisar: false },
      { nome: "Motivo do Encerramento", chave: "motivoEncerramentoDescricao", tipo: "texto", selectOptions: null, sort: false, pesquisar: false },
      { nome: "ações", chave: "acoes", tipo: "button", selectOptions: null, sort: false, pesquisar: false },
    ],
    acoes_dropdown: [ //botão de acoes de cada registro
      { nome: 'Visualizar', chave: 'visualizar' }
    ]
  }

}

const PageLista = () => {
  const router = useRouter();
  const [dados, setDados] = useState<any>({ content: [] });

  const chamarFuncao = (nomeFuncao = "", valor: any = null) => {
    switch (nomeFuncao) {
      case 'pesquisar':
        pesquisarRegistro(valor);
        break;
      case 'visualizar':
        visualizarRegistro(valor);
        break;
      default:
        break;
    }
  }

  // GET /beneficio/inativos filtra o estudante pelos parâmetros "nome" e "cpf"
  const montarParametros = (params: any) => {
    if (params == null) return { size: 10, page: 0 };
    const { ["estudantes.nome"]: nome, ["estudantes.cpf"]: cpf, ...demais } = params;
    return {
      ...demais,
      ...(nome ? { nome } : {}),
      ...(cpf ? { cpf } : {}),
    };
  };

  // Função para carregar os dados
  const pesquisarRegistro = async (params = null) => {
    try {
      let body = {
        metodo: 'get',
        uri: '/' + estrutura.uri,
        params: montarParametros(params),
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
          let dadosTratados = (response.data.content ?? []).map((item: any) => {
            return {
              ...item,
              tipoBeneficio: {
                ...item.tipoBeneficio,
                valorBeneficio: aplicarMascara(item.tipoBeneficio?.valorBeneficio, 'valor')
              },
              inicioBeneficio: aplicarMascara(item.inicioBeneficio, 'dataIsoBr'),
              fimBeneficio: aplicarMascara(item.fimBeneficio, 'dataIsoBr'),
              motivoEncerramentoDescricao: motivosEncerramento[item.motivoEncerramento] ?? "Não informado",
            };
          });
          response.data.content = dadosTratados;
          setDados(response.data);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar registros:', error);
    }
  };
  // Função que redireciona para a tela do benefício
  const visualizarRegistro = (item: any) => {
    router.push('/prae/beneficios/beneficios/' + item.id + '?inativo=true');
  };

  useEffect(() => {
    chamarFuncao('pesquisar', null);
  }, []);

  return (
    <main className="flex flex-wrap justify-center mx-auto">
      {/*
      Em telas muito pequenas: w-full, p-4
      A partir de sm (>=640px): p-6
      A partir de md (>=768px): p-8
      A partir de lg (>=1024px): p-12
      A partir de xl (>=1280px): p-16
      A partir de 2xl (>=1536px): p-20 e w-10/12
    */}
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
