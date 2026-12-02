"use client"
import withAuthorization from '@/components/AuthProvider/withAuthorization';
import ConsultaAgendamentos from '../ConsultaAgendamentos';

const PageAgendamentosPorEstudante = () => <ConsultaAgendamentos tipo="estudante" />;

export default withAuthorization(PageAgendamentosPorEstudante);
