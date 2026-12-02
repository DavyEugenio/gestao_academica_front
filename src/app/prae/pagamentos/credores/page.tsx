"use client"
import { useAuthService } from '@/app/authentication/auth.hook';
import withAuthorization from '@/components/AuthProvider/withAuthorization';
import Cabecalho from '@/components/Layout/Interno/Cabecalho';
import Tabela from '@/components/Tabela/Estrutura';
import { generica } from '@/utils/api';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

/**
 * Credores: estudantes com benefícios ativos, aptos a receber pagamento.
 *
 * GET /estudantes/credores (GESTOR/ADMINISTRADOR) → Page<CredorResponse>:
 *   { estudante: EstudanteResponse, dadosBancarios: DadosBancarios, beneficios: Beneficio[] }
 *
 * O backend não aplica filtros nessa rota (só paginação), por isso as colunas não têm pesquisa.
 */
const estrutura: any = {

    uri: "estudantes/credores", //caminho base

    cabecalho: { //cabecalho da pagina
        titulo: "Credores",
        migalha: [
            { nome: 'Home', link: '/home' },
            { nome: 'Prae', link: '/prae' },
            { nome: 'Credores', link: '/prae/pagamentos/credores' },
        ]
    },

    tabela: {
        configuracoes: {
            pesquisar: false,//campo pesquisar nas colunas (booleano)
            cabecalho: true,//cabecalho da tabela (booleano)
            rodape: true,//rodape da tabela (booleano)
        },
        botoes: [],
        colunas: [ //colunas da tabela
            { nome: "Nome", chave: "nome", tipo: "texto", selectOptions: null, sort: false, pesquisar: false },
            { nome: "CPF", chave: "cpf", tipo: "texto", selectOptions: null, sort: false, pesquisar: false },
            { nome: "Matrícula", chave: "matricula", tipo: "texto", selectOptions: null, sort: false, pesquisar: false },
            { nome: "Curso", chave: "curso", tipo: "texto", selectOptions: null, sort: false, pesquisar: false },
            { nome: "Dados Bancários", chave: "contaBancaria", tipo: "texto", selectOptions: null, sort: false, pesquisar: false },
            { nome: "Benefícios Ativos", chave: "beneficiosDescricao", tipo: "texto", selectOptions: null, sort: false, pesquisar: false },
            { nome: "Valor Mensal", chave: "valorMensal", tipo: "valor", selectOptions: null, sort: false, pesquisar: false },
            { nome: "ações", chave: "acoes", tipo: "button", selectOptions: null, sort: false, pesquisar: false },
        ],
        acoes_dropdown: [ //botão de acoes de cada registro
            { nome: 'Visualizar Estudante', chave: 'visualizar' },
            { nome: 'Documentos', chave: 'documentos' },
        ]
    }

}

// Achata o CredorResponse para as colunas da tabela
const montarLinha = (credor: any) => {
    const estudante = credor?.estudante ?? {};
    const banco = credor?.dadosBancarios;
    const beneficios: any[] = Array.isArray(credor?.beneficios) ? credor.beneficios : [];
    const valorMensal = beneficios.reduce(
        (total, beneficio) => total + Number(beneficio?.valorPagamento ?? beneficio?.tipoBeneficio?.valorBeneficio ?? 0),
        0
    );

    return {
        id: estudante.id,
        nome: estudante.nomeSocial || estudante.nome || "-",
        cpf: estudante.cpf || "-",
        matricula: estudante.matricula || "-",
        curso: estudante.curso?.nome || "-",
        contaBancaria: banco
            ? `${banco.banco ?? "-"} • Ag. ${banco.agencia ?? "-"} • Conta ${banco.conta ?? "-"}${banco.tipoConta ? ` (${banco.tipoConta})` : ""}`
            : "Não informado",
        beneficiosDescricao: beneficios.length
            ? beneficios.map((beneficio) => beneficio?.tipoBeneficio?.tipo || beneficio?.tipoBeneficio?.descricao || "-").join(", ")
            : "-",
        valorMensal: valorMensal.toFixed(2),
    };
};

const PageLista = () => {
    const router = useRouter();
    const auth = useAuthService();
    const [dados, setDados] = useState<any>({ content: [] });

    const isGestorOuAdmin = auth.isGestor() || auth.isAdmin();

    const chamarFuncao = (nomeFuncao = "", valor: any = null) => {
        switch (nomeFuncao) {
            case 'pesquisar':
                pesquisarRegistro(valor);
                break;
            case 'visualizar':
                visualizarRegistro(valor);
                break;
            case 'documentos':
                visualizarDocumentos(valor);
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
                params: params != null ? params : { size: 10, page: 0 },
                data: {}
            }
            const response = await generica(body);
            //tratamento dos erros
            if (!response || response.status < 200 || response.status >= 300) {
                return; // generica já exibe o erro
            }
            if (response.data) {
                const pagina = response.data;
                const content = Array.isArray(pagina) ? pagina : (pagina.content ?? []);
                setDados({ ...pagina, content: content.map(montarLinha) });
            }
        } catch (error) {
            console.error('Erro ao carregar registros:', error);
            toast.error("Erro ao carregar credores. Tente novamente!", { position: "top-left" });
        }
    };
    // Função que redireciona para o cadastro do estudante
    const visualizarRegistro = (item: any) => {
        router.push('/prae/estudantes/' + item.id);
    };
    // Função que redireciona para a pasta documental do estudante
    const visualizarDocumentos = (item: any) => {
        router.push('/prae/estudantes/' + item.id + '/documentos');
    };

    useEffect(() => {
        if (auth.isLoading) return;
        if (!isGestorOuAdmin) {
            toast.error("Apenas gestores e administradores podem consultar os credores.", { position: "top-left" });
            router.push('/prae');
            return;
        }
        chamarFuncao('pesquisar', null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [auth.isLoading]);

    if (auth.isLoading || !isGestorOuAdmin) return null;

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
