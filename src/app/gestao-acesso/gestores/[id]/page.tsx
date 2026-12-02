"use client";
import withAuthorization from "@/components/AuthProvider/withAuthorization";
import Cadastro from "@/components/Cadastro/Estrutura";
import Cabecalho from "@/components/Layout/Interno/Cabecalho";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { generica } from "@/utils/api";
import React from "react";
import { useAuthService } from "@/app/authentication/auth.hook";

/**
 * Cadastro de gestor da PRAE (exclusivo para administradores).
 *
 * - /gestao-acesso/gestores/criar → administrador cadastra um novo gestor
 *                                   (POST /usuario/gestor: cria a conta no Keycloak com a role GESTOR e o registro)
 * - /gestao-acesso/gestores/{id}  → administrador consulta um gestor (somente leitura;
 *                                   o backend não tem edição de outro gestor)
 */
const cadastro = () => {
  const auth = useAuthService();
  const router = useRouter();
  const { id } = useParams();

  const [dadosPreenchidos, setDadosPreenchidos] = useState<any>({});

  const isCreateMode = id == "criar";
  const isEditMode = !isCreateMode;
  const isAdmin = auth.isAdmin();

  const estrutura: any = {
    uri: "gestor",
    cabecalho: {
      titulo: isCreateMode ? "Cadastrar Gestor" : "Gestor",
      migalha: [
        { nome: 'Home', link: '/home' },
        { nome: 'Gestão de Acesso', link: '/gestao-acesso' },
        { nome: 'Gestores', link: '/gestao-acesso/gestores' },
        {
          nome: isEditMode ? "Visualizar" : "Criar",
          link: `/gestao-acesso/gestores/${isEditMode ? id : "criar"}`,
        }
      ],
    },
    cadastro: {
      campos: [
        {
          line: 1,
          colSpan: "md:col-span-1",
          nome: "Nome do Gestor",
          chave: "nome",
          tipo: "text",
          mensagem: "Nome completo",
          obrigatorio: isCreateMode,
          bloqueado: isEditMode,
        },
        {
          line: 1,
          colSpan: "md:col-span-1",
          nome: "Nome Social",
          chave: "nomeSocial",
          tipo: "text",
          mensagem: "Opcional",
          obrigatorio: false,
          bloqueado: isEditMode,
        },
        {
          line: 1,
          colSpan: "md:col-span-1",
          nome: "E-mail",
          chave: "email",
          tipo: "email",
          mensagem: "email@ufape.edu.br",
          obrigatorio: isCreateMode,
          bloqueado: isEditMode,
        },
        {
          line: 2,
          colSpan: "md:col-span-1",
          nome: "CPF",
          chave: "cpf",
          tipo: "text",
          mensagem: "000.000.000-00",
          obrigatorio: isCreateMode,
          bloqueado: isEditMode,
          mascara: "cpf",
        },
        {
          line: 2,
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
          line: 2,
          colSpan: "md:col-span-1",
          nome: "Siape",
          chave: "siape",
          tipo: "text",
          mensagem: "Matrícula SIAPE",
          obrigatorio: isCreateMode,
          bloqueado: isEditMode,
        },
        ...(isCreateMode
          ? [
            {
              line: 3,
              colSpan: "md:col-span-1",
              nome: "Senha inicial",
              chave: "senha",
              tipo: "password",
              mensagem: "Mínimo de 8 caracteres",
              obrigatorio: true,
            },
            {
              line: 3,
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
      acoes: isCreateMode ? [
        { nome: "Cancelar", chave: "voltar", tipo: "botao" },
        { nome: "Cadastrar", chave: "salvar", tipo: "submit" }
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
    router.push("/gestao-acesso/gestores");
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
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((item.email ?? "").trim())) erros.push("Informe um e-mail válido");
    if (!/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(item.cpf ?? "")) erros.push("CPF deve estar no formato 000.000.000-00");
    if (!/^\(\d{2}\) \d{5}-\d{4}$/.test(item.telefone ?? "")) erros.push("Telefone deve estar no formato (00) 00000-0000");
    if ((item.senha ?? "").length < 8) erros.push("A senha deve ter pelo menos 8 caracteres");
    else if (item.senha !== item.repetirSenha) erros.push("A senha e a confirmação não correspondem");
    erros.forEach((e) => toast.error(e, { position: "top-left" }));
    return erros.length === 0;
  };

  // GestorRequest (POST /usuario/gestor)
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
    };
  };

  const salvarRegistro = async (item: any) => {
    try {
      if (!isAdmin) {
        toast.error("Apenas administradores podem cadastrar gestores.", { position: "top-left" });
        return;
      }
      if (!checarObrigatorios()) return;
      if (!validarCriacao(item)) return;

      const body = { metodo: "post", uri: "/usuario/gestor", params: {}, data: dadosCriacao(item) };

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
        title: "Gestor cadastrado com sucesso!",
        text: "Informe ao gestor o e-mail e a senha inicial para o primeiro acesso.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#972E3F",
      }).then(() => {
        router.push("/gestao-acesso/gestores");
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
        uri: `/${estrutura.uri}/${item}`,
        params: {},
        data: {},
      };
      const response = await generica(body);
      if (!response) throw new Error("Resposta inválida do servidor.");
      if (response.status < 200 || response.status >= 300) return;
      // GestorResponse é plano: herda nome, cpf, email... de UsuarioResponse
      setDadosPreenchidos({ ...response.data });
    } catch (error) {
      console.error("DEBUG: Erro ao localizar registro:", error);
      toast.error("Erro ao localizar registro. Tente novamente!", { position: "top-left" });
    }
  };

  useEffect(() => {
    if (auth.isLoading) return;
    if (!isAdmin) {
      toast.error("Apenas administradores podem gerenciar gestores.", { position: "top-left" });
      router.push("/gestao-acesso");
      return;
    }
    if (isCreateMode) return;
    if (id) chamarFuncao("editar", id);
    else chamarFuncao("voltar");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, auth.isLoading]);

  if (auth.isLoading || !isAdmin) return null;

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
