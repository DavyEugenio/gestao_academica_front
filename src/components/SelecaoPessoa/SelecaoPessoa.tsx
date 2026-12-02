"use client"
import Tabela from '@/components/Tabela/Estrutura';
import TabelaEstudantes from '@/components/Tabela/Estudantes/TabelaEstudante';
import { generica } from '@/utils/api';
import aplicarMascara from '@/utils/mascaras';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { School, SwapHoriz, Work } from '@mui/icons-material';

export type TipoPessoa = 'estudante' | 'profissional';

const config = {
  estudante: {
    rotulo: 'Estudante',
    uri: '/estudantes',
    detalhe: (p: any) => (p.cpf ? `CPF: ${aplicarMascara(p.cpf, 'cpf')}` : ''),
  },
  profissional: {
    rotulo: 'Profissional',
    uri: '/profissional',
    detalhe: (p: any) => (p.especialidade ? `Especialidade: ${p.especialidade}` : ''),
  },
};

const estruturaProfissionais: any = {
  uri: 'profissional',
  tabela: {
    configuracoes: { pesquisar: true, cabecalho: true, rodape: true },
    botoes: [],
    colunas: [
      { nome: 'Nome', chave: 'nome', tipo: 'texto', selectOptions: null, sort: false, pesquisar: true },
      { nome: 'Siape', chave: 'siape', tipo: 'texto', selectOptions: null, sort: false, pesquisar: true },
      { nome: 'Especialidade', chave: 'especialidade', tipo: 'texto', selectOptions: null, sort: false, pesquisar: true },
      { nome: 'ações', chave: 'acoes', tipo: 'button', selectOptions: null, sort: false, pesquisar: false },
    ],
    acoes_dropdown: [{ nome: 'Selecionar', chave: 'selecionar' }],
  },
};

export const TabelaSelecaoPessoa = ({ tipo, onSelecionar }: { tipo: TipoPessoa; onSelecionar: (pessoa: any) => void }) => {
  const { rotulo, uri } = config[tipo];
  const [pessoas, setPessoas] = useState<any>({ content: [] });

  const pesquisar = async (params: any = null) => {
    try {
      const response = await generica({
        metodo: 'get',
        uri,
        params: params != null ? params : { size: 10, page: 0 },
        data: {},
      });
      if (response?.data?.errors != undefined) {
        toast('Erro. Tente novamente!', { position: 'bottom-left' });
      } else if (response?.data?.error != undefined) {
        toast(response.data.error.message, { position: 'bottom-left' });
      } else if (response?.data) {
        setPessoas(response.data);
      }
    } catch (error) {
      console.error('Erro ao carregar registros:', error);
    }
  };

  const chamarFuncao = (nomeFuncao = '', valor: any = null) => {
    if (nomeFuncao === 'pesquisar') pesquisar(valor);
    if (nomeFuncao === 'selecionar') onSelecionar(valor);
  };

  useEffect(() => {
    pesquisar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipo]);

  return (
    <>
      <div className="mt-6">
        <h2 className="text-2xl font-semibold text-extra-50">Selecione o {rotulo.toLowerCase()}</h2>
        <p className="text-sm text-gray-500">
          Use os filtros para encontrar e escolha <strong>Selecionar</strong> nas ações.
        </p>
      </div>
      {tipo === 'estudante' ? (
        <TabelaEstudantes
          botoes={[]}
          acoes={[{ nome: 'Selecionar', chave: 'selecionar' }]}
          dados={pessoas}
          chamarFuncao={chamarFuncao}
        />
      ) : (
        <Tabela dados={pessoas} estrutura={estruturaProfissionais} chamarFuncao={chamarFuncao} />
      )}
    </>
  );
};

export type InformacaoPessoa = { rotulo: string; valor?: string | null };

export const PessoaSelecionada = ({
  tipo,
  pessoa,
  titulo,
  onTrocar,
  informacoes = [],
}: {
  tipo: TipoPessoa;
  pessoa: any;
  titulo: string;
  onTrocar?: () => void;
  informacoes?: InformacaoPessoa[];
}) => {
  const { rotulo, detalhe } = config[tipo];

  return (
    <div className="mt-6 mb-2 p-5 bg-white rounded-xl shadow-sm border border-gray-200">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-extra-50 text-white flex items-center justify-center">
          {tipo === 'estudante' ? <School /> : <Work />}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{titulo}</p>
          <p className="text-xl font-semibold text-extra-50 truncate">{pessoa.nome}</p>
          {detalhe(pessoa) && <p className="text-sm text-gray-500">{detalhe(pessoa)}</p>}
        </div>
      </div>
      {onTrocar && (
        <button
          type="button"
          className="flex-shrink-0 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md border border-extra-50 text-extra-50 bg-white hover:bg-blue-50 transition-colors duration-200"
          onClick={onTrocar}
        >
          <SwapHoriz fontSize="small" />
          Trocar {rotulo.toLowerCase()}
        </button>
      )}
    </div>
    {informacoes.length > 0 && (
      <dl className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
        {informacoes.map((info) => (
          <div key={info.rotulo} className="min-w-0">
            <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{info.rotulo}</dt>
            <dd className="text-sm text-gray-900 break-words">{info.valor || "Não informado"}</dd>
          </div>
        ))}
      </dl>
    )}
    </div>
  );
};
