"use client"
import Cabecalho from '@/components/Layout/Interno/Cabecalho';
import Tabela from '@/components/Tabela/Estrutura';
import { generica } from '@/utils/api';
import { useAuthService } from '@/app/authentication/auth.hook';
import aplicarMascara from '@/utils/mascaras';
import { useState } from 'react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import { PessoaSelecionada, TabelaSelecaoPessoa, TipoPessoa } from '@/components/SelecaoPessoa/SelecaoPessoa';

const config = {
  estudante: {
    titulo: 'Agendamentos por Estudante',
    rota: '/prae/agendamentos/calendario/agendamentos-por-aluno',
    uriAgendamentos: (id: string) => `/agendamento/estudante/${id}`,
  },
  profissional: {
    titulo: 'Agendamentos por Profissional',
    rota: '/prae/agendamentos/calendario/agendamentos-por-profissional',
    uriAgendamentos: (id: string) => `/agendamento/profissional/${id}`,
  },
};

const modalidades: Record<string, string> = { PRESENCIAL: 'Presencial', REMOTO: 'Remoto' };

const normalizar = (texto: any) =>
  String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const ConsultaAgendamentos = ({ tipo }: { tipo: TipoPessoa }) => {
  const auth = useAuthService();
  const { titulo, rota, uriAgendamentos } = config[tipo];

  const podeCancelar = tipo === 'estudante' && auth.isProfissional();

  const [selecionado, setSelecionado] = useState<any>(null);
  const [agendamentos, setAgendamentos] = useState<any[]>([]);
  const [filtros, setFiltros] = useState<any>({ size: 10, page: 0 });

  const cabecalho = {
    titulo,
    migalha: [
      { nome: 'Home', link: '/home' },
      { nome: 'Prae', link: '/prae' },
      { nome: titulo, link: rota },
    ],
  };

  const estruturaAgendamentos: any = {
    uri: 'agendamento',
    tabela: {
      configuracoes: { pesquisar: true, cabecalho: true, rodape: true },
      botoes: [],
      colunas: [
        ...(tipo === 'profissional'
          ? [
            { nome: 'Estudante', chave: 'estudante.nome', tipo: 'texto', selectOptions: null, sort: false, pesquisar: true },
            { nome: 'Curso', chave: 'estudante.curso.nome', tipo: 'texto', selectOptions: null, sort: false, pesquisar: true },
          ]
          : []),
        { nome: 'Tipo de Atendimento', chave: 'tipoAtendimento', tipo: 'texto', selectOptions: null, sort: false, pesquisar: true },
        { nome: 'Dia de Atendimento', chave: 'data', tipo: 'data', selectOptions: null, sort: false, pesquisar: true },
        { nome: 'Horário', chave: 'horario', tipo: 'texto', selectOptions: null, sort: false, pesquisar: false },
        { nome: 'Modalidade', chave: 'modalidadeDescricao', tipo: 'texto', selectOptions: null, sort: false, pesquisar: false },
        ...(podeCancelar
          ? [{ nome: 'ações', chave: 'acoes', tipo: 'button', selectOptions: null, sort: false, pesquisar: false }]
          : []),
      ],
      acoes_dropdown: podeCancelar ? [{ nome: 'Cancelar', chave: 'cancelar' }] : [],
    },
  };

  const tratarErro = (response: any) => {
    if (response?.data?.errors != undefined) {
      toast('Erro. Tente novamente!', { position: 'bottom-left' });
      return true;
    }
    if (response?.data?.error != undefined) {
      toast(response.data.error.message, { position: 'bottom-left' });
      return true;
    }
    return false;
  };

  const pesquisarAgendamentos = async (pessoa: any) => {
    try {
      const response = await generica({
        metodo: 'get',
        uri: uriAgendamentos(pessoa.id),
        params: { size: 1000, page: 0, sort: 'id,desc' },
        data: {},
      });
      if (tratarErro(response) || !response?.data) return;
      const lista = Array.isArray(response.data) ? response.data : (response.data.content ?? []);
      setAgendamentos(lista.map((item: any) => ({
        ...item,
        horario: item.vaga ? `${item.vaga.horaInicio ?? ''}${item.vaga.horaFim ? ' - ' + item.vaga.horaFim : ''}` : '',
        modalidadeDescricao: modalidades[item.modalidade] ?? item.modalidade ?? '',
      })));
    } catch (error) {
      console.error('Erro ao carregar agendamentos:', error);
    }
  };

  const selecionar = (pessoa: any) => {
    setSelecionado(pessoa);
    setFiltros({ size: 10, page: 0 });
    pesquisarAgendamentos(pessoa);
  };

  const desselecionar = () => {
    setSelecionado(null);
    setAgendamentos([]);
  };

  const filtrados = agendamentos.filter((item: any) =>
    (!filtros['estudante.nome'] || normalizar(item.estudante?.nome).includes(normalizar(filtros['estudante.nome']))) &&
    (!filtros['estudante.curso.nome'] || normalizar(item.estudante?.curso?.nome).includes(normalizar(filtros['estudante.curso.nome']))) &&
    (!filtros.tipoAtendimento || normalizar(item.tipoAtendimento).includes(normalizar(filtros.tipoAtendimento))) &&
    (!filtros.data || item.data === filtros.data)
  );
  const size = Number(filtros.size) || 10;
  const totalPages = Math.max(1, Math.ceil(filtrados.length / size));
  const page = Math.min(Number(filtros.page) || 0, totalPages - 1);
  const paginaAgendamentos = {
    content: filtrados.slice(page * size, page * size + size),
    totalElements: filtrados.length,
    totalPages,
    number: page,
    size,
    first: page === 0,
    last: page >= totalPages - 1,
  };

  const cancelarRegistro = async (item: any) => {
    const confirmacao = await Swal.fire({
      title: `Você deseja cancelar o atendimento ${item.tipoAtendimento}, agendado para o dia ${aplicarMascara(item.data, 'dataIsoBr')}, às ${item.vaga?.horaInicio}?`,
      text: 'Essa ação não poderá ser desfeita',
      icon: 'warning',
      input: 'textarea',
      inputLabel: 'Motivo do cancelamento',
      inputPlaceholder: 'Informe o motivo...',
      inputAttributes: { maxlength: '255' },
      inputValidator: (value: string) => (!value?.trim() ? 'Informe o motivo do cancelamento' : undefined),
      showCancelButton: true,
      confirmButtonColor: '#1A759F',
      cancelButtonColor: '#9F2A1A',
      confirmButtonText: 'Sim, eu quero!',
      cancelButtonText: 'Cancelar',
      customClass: { popup: 'my-swal-popup', title: 'my-swal-title', htmlContainer: 'my-swal-html' },
    });
    if (!confirmacao.isConfirmed) return;

    const response = await generica({
      metodo: 'post',
      uri: `/agendamento/${item.id}/cancelar`,
      params: {},
      data: { motivo: confirmacao.value.trim() },
    });
    if (response && response.status >= 200 && response.status < 300) {
      if (selecionado) pesquisarAgendamentos(selecionado);
      Swal.fire({ title: 'Agendamento cancelado com sucesso!', icon: 'success' });
    }
  };

  const chamarFuncao = (nomeFuncao = '', valor: any = null) => {
    switch (nomeFuncao) {
      case 'pesquisar':
        setFiltros((prev: any) => ({ ...prev, ...(valor ?? {}) }));
        break;
      case 'cancelar':
        if (podeCancelar) cancelarRegistro(valor);
        break;
      default:
        break;
    }
  };


  return (
    <main className="flex flex-wrap justify-center mx-auto">
      <div className="w-full sm:w-11/12 2xl:w-10/12 p-4 sm:p-6 md:p-8 lg:p-12 :p-16 2xl:p-20 pt-7 md:pt-8 md:pb-8 ">
        <Cabecalho dados={cabecalho} />

        {!selecionado ? (
          <TabelaSelecaoPessoa tipo={tipo} onSelecionar={selecionar} />
        ) : (
          <>
            <PessoaSelecionada
              tipo={tipo}
              pessoa={selecionado}
              titulo={`Agendamentos do ${tipo}`}
              onTrocar={desselecionar}
            />
            <Tabela dados={paginaAgendamentos} estrutura={estruturaAgendamentos} chamarFuncao={chamarFuncao} />
          </>
        )}
      </div>
    </main>
  );
};

export default ConsultaAgendamentos;
