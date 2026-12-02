"use client"
import withAuthorization from '@/components/AuthProvider/withAuthorization';
import ConsultaAgendamentos from '../ConsultaAgendamentos';

const PageAgendamentosPorProfissional = () => <ConsultaAgendamentos tipo="profissional" />;

export default withAuthorization(PageAgendamentosPorProfissional);
