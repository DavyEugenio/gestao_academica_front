"use client";
import withAuthorization from "@/components/AuthProvider/withAuthorization";
import Cadastro from "@/components/Cadastro/Estrutura";
import Cabecalho from "@/components/Layout/Interno/Cabecalho";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { generica } from "@/utils/api";
import React from "react";
import { useAuthService } from "../../../authentication/auth.hook";

/**
 * Cadastro de profissional.
 *
 * - /prae/profissionais/criar  → gestor/administrador cadastra um novo profissional
 *                                (POST /usuario/profissional: cria a conta no Keycloak e o registro)
 * - /prae/profissionais/atual  → o próprio profissional vê e edita a especialidade
 *                                (GET /profissional/current, PATCH /profissional)
 * - /prae/profissionais/{id}   → gestor/administrador consulta um profissional (somente leitura;
 *                                o backend não tem edição de outro profissional)
 * Também é exibida em /gestao-acesso/profissionais/{criar|id}, para o administrador;
 * rotas e migalha seguem o módulo em que a página foi aberta.
 */
const cadastro = () => {
  const auth = useAuthService();
  const router = useRouter();
  const pathname = usePathname();
  const { id } = useParams();

  const naGestaoAcesso = pathname.startsWith("/gestao-acesso");
  const rotaModulo = naGestaoAcesso ? "/gestao-acesso" : "/prae";
  const rotaBase = rotaModulo + "/profissionais";

  const [dadosPreenchidos, setDadosPreenchidos] = useState<any>({});

  const isCreateMode = id == "criar";
  const isEditMode = !isCreateMode;
  const isGestorOuAdmin = auth.isGestor() || auth.isAdmin();
  const isProprioCadastro = isEditMode && auth.isProfissional() && !isGestorOuAdmin;
  const podeSalvar = isCreateMode ? isGestorOuAdmin : isProprioCadastro;

  const estrutura: any = {
    uri: "profissional",
    cabecalho: {
      titulo: isCreateMode ? "Cadastrar Profissional" : isProprioCadastro ? "Meu Cadastro" : "Profissional",
      migalha: [
        { nome: 'Home', link: '/home' },
        naGestaoAcesso ? { nome: 'Gestão de Acesso', link: '/gestao-acesso' } : { nome: 'Prae', link: '/prae' },
        isProprioCadastro ? { nome: 'Meu Cadastro', link: '/prae/profissionais/atual' } :
          { nome: 'Profissionais', link: rotaBase },
        {
          nome: isEditMode ? "Editar" : "Criar",
          link: `${rotaBase}/${isEditMode ? id : "criar"}`,
        }
      ],
    },
    cadastro: {
      campos: [
        {
          line: 2,
          colSpan: "md:col-span-1",
          nome: "Nome do Profissional",
          chave: "nome",
          tipo: "text",
          mensagem: "Digite",
          obrigatorio: isCreateMode,
          bloqueado: isEditMode,
        },
        {
          line: 2,
          colSpan: "md:col-span-1",
          nome: "Nome Social",
          chave: "nomeSocial",
          tipo: "text",
          mensagem: "Digite o nome social",
          obrigatorio: false,
          bloqueado: isEditMode,
        },
        {
          line: 2,
          colSpan: "md:col-span-1",
          nome: "E-mail",
          chave: "email",
          tipo: "text",
          mensagem: "Digite",
          obrigatorio: isCreateMode,
          bloqueado: isEditMode,
        },
        {
          line: 3,
          colSpan: "md:col-span-1",
          nome: "CPF",
          chave: "cpf",
          tipo: "text",
          mensagem: "Digite",
          obrigatorio: isCreateMode,
          bloqueado: isEditMode,
          mascara: "cpf",
        },
        {
          line: 3,
          colSpan: "md:col-span-1",
          nome: "Telefone",
          chave: "telefone",
          tipo: "text",
          mensagem: "(00) 00000-0000",
          obrigatorio: isCreateMode, // @NumeroValido no backend recusa telefone vazio
          bloqueado: isEditMode,
          mascara: "celular",
        },
        {
          line: 3,
          colSpan: "md:col-span-1",
          nome: "Siape",
          chave: "siape",
          tipo: "text",
          mensagem: "Digite",
          obrigatorio: isCreateMode,
          bloqueado: isEditMode,
        },
        {
          line: 4,
          colSpan: "md:col-span-1",
          nome: "Especialidade",
          chave: "especialidade",
          tipo: "text",
          obrigatorio: true,
          mensagem: "Ex.: Psicologia, Serviço Social",
          bloqueado: !podeSalvar,
        },
        ...(isCreateMode
          ? [
            {
              line: 5,
              colSpan: "md:col-span-1",
              nome: "Senha inicial",
              chave: "senha",
              tipo: "password",
              mensagem: "Mínimo de 8 caracteres",
              obrigatorio: true,
            },
            {
              line: 5,
              colSpan: "md:col-span-1",
              nome: "Repetir senha",
              chave: "repetirSenha",
              tipo: "password",
              mensagem: "Repita a senha",
              obrigatorio: true,
            },
          ]
          : []),
      ],
      acoes: podeSalvar ? [
        { nome: "Cancelar", chave: "voltar", tipo: "botao" },
        { nome: isEditMode ? "Salvar" : "Cadastrar", chave: "salvar", tipo: "submit" }
      ] : [
        { nome: "Voltar", chave: "voltar", tipo: "botao" },
      ],
    },
  };

  const chamarFuncao = async (nomeFuncao = "", valor: any = null) => {
    switch (nomeFuncao) {
      case "salvar":
        await salvarRegistro(valor);
        break;
      case "voltar":
        voltarRegistro();
        break;
      case "editar":
        editarRegistro(valor);
        break;
      default:
        break;
    }
  };

  const voltarRegistro = () => {
    if (isProprioCadastro) router.push("/prae");
    else router.push(rotaBase);
  };

  const checarObrigatorios = () => {
    let retorno = true;
    for (const campo of estrutura.cadastro.campos) {
      if (campo.obrigatorio) {
        const valor = dadosPreenchidos[campo.chave];
        if (valor === null || valor === undefined || String(valor).trim() === "") {
          toast.error(`O campo ${campo.nome} é obrigatório`, { position: "top-left" });
          retorno = false;
        }
      }
    }
    return retorno;
  };

  const validarCriacao = (item: any) => {
    const erros: string[] = [];
    if ((item.senha ?? "").length < 8) erros.push("A senha deve ter pelo menos 8 caracteres");
    else if (item.senha !== item.repetirSenha) erros.push("A senha e a confirmação não correspondem");
    if (!/^\(\d{2}\) \d{5}-\d{4}$/.test(item.telefone ?? "")) erros.push("Telefone deve estar no formato (00) 00000-0000");
    const especialidade = (item.especialidade ?? "").trim();
    if (especialidade.length < 3) erros.push("A especialidade deve ter pelo menos 3 caracteres");
    erros.forEach((e) => toast.error(e, { position: "top-left" }));
    return erros.length === 0;
  };

  // ProfissionalRequest (POST /usuario/profissional)
  const dadosCriacao = (item: any) => {
    const vazioParaNull = (v: any) => (typeof v === "string" && v.trim() ? v.trim() : null);
    return {
      nome: item.nome?.trim(),
      nomeSocial: vazioParaNull(item.nomeSocial),
      email: item.email?.trim(),
      cpf: item.cpf,
      telefone: item.telefone,
      senha: item.senha,
      siape: item.siape?.trim(),
      especialidade: item.especialidade?.trim(),
    };
  };

  const salvarRegistro = async (item: any) => {
    try {
      if (!checarObrigatorios()) return;
      if (isCreateMode && !validarCriacao(item)) return;

      const body = isCreateMode
        ? { metodo: "post", uri: "/usuario/profissional", params: {}, data: dadosCriacao(item) }
        : { metodo: "patch", uri: "/profissional", params: {}, data: { especialidade: item.especialidade?.trim() } };

      const response = await generica(body);
      if (!response || response.status < 200 || response.status >= 300) {
        if (response?.data?.errors) {
          Object.entries(response.data.errors).forEach(([campo, msg]) => {
            toast.error(`${campo}: ${msg}`, { position: "top-left" });
          });
        } else if (response?.status === 409) {
          toast.error(response.data?.message || "CPF ou e-mail já cadastrados.", { position: "top-left" });
        }
        return;
      }

      Swal.fire({
        title: isCreateMode ? "Profissional cadastrado com sucesso!" : "Cadastro atualizado com sucesso!",
        text: isCreateMode ? "Informe ao profissional o e-mail e a senha inicial para o primeiro acesso." : undefined,
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#972E3F",
      }).then(() => {
        if (isCreateMode) router.push(rotaBase);
      });
    } catch (error) {
      console.error("DEBUG: Erro ao salvar registro:", error);
      toast.error("Erro ao salvar registro. Tente novamente!", { position: "top-left" });
    }
  };

  const editarRegistro = async (item: any) => {
    try {
      const body = {
        metodo: "get",
        uri: item === "current" ? "/profissional/current" : `/${estrutura.uri}/${item}`,
        params: {},
        data: {},
      };
      const response = await generica(body);
      if (!response) throw new Error("Resposta inválida do servidor.");
      if (response.status < 200 || response.status >= 300) return;
      // ProfissionalResponse é plano: herda nome, cpf, email... de UsuarioResponse
      setDadosPreenchidos({
        ...response.data,
        especialidade: response.data.especialidade ?? "",
      });
    } catch (error) {
      console.error("DEBUG: Erro ao localizar registro:", error);
      toast.error("Erro ao localizar registro. Tente novamente!", { position: "top-left" });
    }
  };

  useEffect(() => {
    if (auth.isLoading) return;
    if (isCreateMode) {
      if (!isGestorOuAdmin) {
        toast.error("Apenas gestores e administradores podem cadastrar profissionais.", { position: "top-left" });
        router.push("/prae");
      }
      return;
    }
    // Em Gestão de Acesso, a gestão de profissionais é do administrador
    if (naGestaoAcesso && !auth.isAdmin()) {
      router.replace("/prae/profissionais/" + id);
      return;
    }
    if (id === "atual" || isProprioCadastro) chamarFuncao("editar", "current");
    else if (id) chamarFuncao("editar", id);
    else chamarFuncao("voltar");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, auth.isLoading]);

  return (
    <main className="flex flex-wrap justify-center mx-auto">
      <div className="w-full md:w-11/12 lg:w-10/12 2xl:w-3/4 max-w-6xl p-4 pt-10 md:pt-12 md:pb-12">
        <Cabecalho dados={estrutura.cabecalho} />
        <Cadastro
          estrutura={estrutura}
          dadosPreenchidos={dadosPreenchidos}
          setDadosPreenchidos={setDadosPreenchidos}
          chamarFuncao={chamarFuncao}
        />
      </div>
    </main>
  );
};

export default withAuthorization(cadastro);
