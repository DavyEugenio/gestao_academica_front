
export type Perfil = "administrador" | "gestor" | "profissional" | "estudante";

type RegraRota = { rota: string; perfis: Perfil[]; exata?: boolean };

const ADMIN: Perfil = "administrador";
const GESTOR: Perfil = "gestor";
const PROFISSIONAL: Perfil = "profissional";
const ESTUDANTE: Perfil = "estudante";
const TODOS: Perfil[] = [ADMIN, GESTOR, PROFISSIONAL, ESTUDANTE];

export const ROTAS_PUBLICAS = [
  "/login",
  "/conta/criar-conta",
  "/conta/recuperar-senha",
  "/conta/redefinir-senha",
  "/relatorio-financeiro",
  "/authentication",
];

const REGRAS: RegraRota[] = [
  { rota: "/gestao-acesso", perfis: [ADMIN, GESTOR], exata: true },
  { rota: "/gestao-acesso/cursos", perfis: [ADMIN, GESTOR] },
  { rota: "/gestao-acesso/etnia", perfis: [ADMIN, GESTOR] },
  { rota: "/gestao-acesso/usuarios", perfis: [ADMIN] },
  { rota: "/gestao-acesso/gestores", perfis: [ADMIN] },
  { rota: "/gestao-acesso/profissionais", perfis: [ADMIN] },
  { rota: "/gestao-acesso", perfis: [ADMIN] },

  { rota: "/gestao-edital", perfis: [ADMIN] },
  { rota: "/gestao-extra-sisu", perfis: [ADMIN] },
  { rota: "/pdi", perfis: [ADMIN] },

  { rota: "/prae/estudantes/atual", perfis: [ESTUDANTE] },
  { rota: "/prae/estudantes", perfis: [ADMIN, GESTOR, PROFISSIONAL] },

  { rota: "/prae/profissionais/atual", perfis: [PROFISSIONAL] },
  { rota: "/prae/profissionais", perfis: [ADMIN, GESTOR] },

  { rota: "/prae/beneficios", perfis: [ADMIN, GESTOR] },

  { rota: "/prae/pagamentos/meus-recebimentos", perfis: [ESTUDANTE] },
  { rota: "/prae/pagamentos/folha-pagamento", perfis: [ADMIN, GESTOR] },
  { rota: "/prae/pagamentos/registrar-folha", perfis: [ADMIN, GESTOR] },
  { rota: "/prae/pagamentos/beneficiarios-pagos", perfis: [ADMIN, GESTOR] },
  { rota: "/prae/pagamentos/credores", perfis: [ADMIN, GESTOR] },
  { rota: "/prae/pagamentos", perfis: [ADMIN, GESTOR, ESTUDANTE] },

  { rota: "/prae/agendamentos/tipo", perfis: [PROFISSIONAL] },
  { rota: "/prae/agendamentos/cronograma", perfis: [PROFISSIONAL, GESTOR], exata: true },
  { rota: "/prae/agendamentos/cronograma", perfis: [PROFISSIONAL] },
  { rota: "/prae/agendamentos/calendario/meus-agendamentos", perfis: [ESTUDANTE, PROFISSIONAL] },
  { rota: "/prae/agendamentos/calendario/meus-cancelamentos", perfis: [ESTUDANTE, PROFISSIONAL] },
  { rota: "/prae/agendamentos/calendario/todos-cancelamentos", perfis: [PROFISSIONAL] },
  { rota: "/prae/agendamentos/calendario/todos-agendamentos", perfis: [PROFISSIONAL] },
  { rota: "/prae/agendamentos/calendario/agendamentos-por-aluno", perfis: [ADMIN, GESTOR, PROFISSIONAL] },
  { rota: "/prae/agendamentos/calendario/agendamentos-por-profissional", perfis: [ADMIN, GESTOR] },
  { rota: "/prae/agendamentos/calendario", perfis: [ESTUDANTE] },

  { rota: "/prae", perfis: TODOS },
];

const casa = (pathname: string, rota: string, exata?: boolean) =>
  pathname === rota || (!exata && pathname.startsWith(rota + "/"));

export const isRotaPublica = (pathname: string) =>
  pathname === "/" || ROTAS_PUBLICAS.some((rota) => casa(pathname, rota));

export const perfisDaRota = (pathname: string): Perfil[] | null =>
  REGRAS.find((regra) => casa(pathname, regra.rota, regra.exata))?.perfis ?? null;

export const podeAcessar = (pathname: string, roles: string[] = []) => {
  const perfis = perfisDaRota(pathname);
  if (!perfis) return true;
  const papeis = roles.map((r) => r.toLowerCase());
  return perfis.some((perfil) => papeis.includes(perfil));
};

export const rotaInicial = (roles: string[] = []) =>
  roles.includes(ADMIN) ? "/home" : "/prae";

export const semPerfil = (roles: string[] = []) => !TODOS.some((perfil) => roles.includes(perfil));
