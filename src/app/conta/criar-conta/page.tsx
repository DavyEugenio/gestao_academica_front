"use client"
import { useState, useEffect, useMemo, useCallback } from "react";
import '../auth-styles.css';
import Link from "next/link";
import axios from "axios";
import { API_BASE_URL, genericaApiAuth } from "@/utils/api";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import Cadastro from "@/components/Cadastro/Estrutura";
import { EnderecoFields } from "@/components/EnderecoAutoComplete/EnderecoFields";

const TIPOS_ARQUIVO = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
const MAX_ARQUIVO_BYTES = 5 * 1024 * 1024;   // spring.servlet.multipart.max-file-size
const MAX_TOTAL_BYTES = 20 * 1024 * 1024;    // spring.servlet.multipart.max-request-size
const MAX_ARQUIVOS = 10;                     // ArmazenamentoService.MAX_FILES_PER_REQUEST

const somenteDigitos = (v: string) => (v || "").replace(/\D/g, "");

const validarCPF = (valor: string) => {
    const cpf = somenteDigitos(valor);
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
    let soma = 0;
    for (let i = 1; i <= 9; i++) soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
    let resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.substring(9, 10))) return false;
    soma = 0;
    for (let i = 1; i <= 10; i++) soma += parseInt(cpf.substring(i - 1, i)) * (12 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    return resto === parseInt(cpf.substring(10, 11));
};

// Formato exigido pelo backend (@NumeroValido): (00) 00000-0000 — máscara "celular"
const telefoneValido = (v: string) => /^\(\d{2}\) \d{5}-\d{4}$/.test(v || "");
const texto = (v: any) => (typeof v === "string" ? v.trim() : "");

const DADOS_INICIAIS = {
    nome: "",
    nomeSocial: "",
    cpf: "",
    telefone: "",
    email: "",
    repetirEmail: "",
    senha: "",
    repetirSenha: "",
    matricula: "",
    cursoId: "",
    tipoEtniaId: "",
    rendaPercapta: null,
    contatoFamilia: "",
    deficiente: false,
    tipoDeficiencia: "",
    cep: "",
    rua: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    estado: "",
    documentos: [] as File[],
};

export default function PageRegister() {
    const router = useRouter();
    const [dadosPreenchidos, setDadosPreenchidos] = useState<any>(DADOS_INICIAIS);
    const [termosUso, setTermosUso] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [errosCampos, setErrosCampos] = useState<string[]>([]);
    const [enviando, setEnviando] = useState(false);
    const [etnias, setEtnias] = useState<any[]>([]);
    const [cursos, setCursos] = useState<any[]>([]);
    const [carregandoListas, setCarregandoListas] = useState(true);

    // Listas públicas usadas nos selects (GET /curso e GET /tipoEtnia são liberados sem login)
    useEffect(() => {
        const carregar = async () => {
            try {
                const [respCursos, respEtnias] = await Promise.all([
                    genericaApiAuth({ metodo: 'get', uri: '/curso', params: { size: 200, page: 0, sort: 'nome' } }),
                    genericaApiAuth({ metodo: 'get', uri: '/tipoEtnia', params: { size: 100, page: 0 } }),
                ]);
                setCursos(Array.isArray(respCursos?.data?.content) ? respCursos.data.content : []);
                setEtnias(Array.isArray(respEtnias?.data?.content) ? respEtnias.data.content : []);
            } catch (error) {
                console.error("Erro ao carregar cursos/etnias:", error);
                toast.error("Erro ao carregar as opções de curso e etnia");
            } finally {
                setCarregandoListas(false);
            }
        };
        carregar();
    }, []);

    const estrutura = useMemo(() => ({
        uri: "usuario/estudante",
        cadastro: {
            campos: [
                { line: 1, nome: "Dados pessoais", chave: "secaoPessoais", tipo: "subtitulo" },
                { line: 2, nome: "Nome", chave: "nome", tipo: "text", mensagem: "Nome completo", obrigatorio: true },
                { line: 2, nome: "Nome social", chave: "nomeSocial", tipo: "text", mensagem: "Opcional" },
                { line: 3, nome: "CPF", chave: "cpf", tipo: "text", mensagem: "000.000.000-00", mascara: "cpf", obrigatorio: true },
                { line: 3, nome: "Telefone", chave: "telefone", tipo: "text", mensagem: "(00) 00000-0000", mascara: "celular", obrigatorio: true },
                { line: 4, nome: "E-mail", chave: "email", tipo: "email", mensagem: "email@ufape.edu.br", obrigatorio: true },
                { line: 4, nome: "Repetir e-mail", chave: "repetirEmail", tipo: "email", mensagem: "Repita o e-mail", obrigatorio: true },

                { line: 5, nome: "Dados acadêmicos", chave: "secaoAcademicos", tipo: "subtitulo" },
                { line: 6, nome: "Matrícula", chave: "matricula", tipo: "text", mensagem: "Sua matrícula", obrigatorio: true },
                {
                    line: 6, nome: "Curso", chave: "cursoId", tipo: "select", obrigatorio: true, bloqueado: carregandoListas,
                    mensagem: carregandoListas ? "Carregando..." : "Selecione o curso",
                    selectOptions: cursos.map((c) => ({ chave: c.id, valor: c.nome })),
                },
                {
                    line: 6, nome: "Etnia", chave: "tipoEtniaId", tipo: "select", obrigatorio: true, bloqueado: carregandoListas,
                    mensagem: carregandoListas ? "Carregando..." : "Selecione a etnia",
                    selectOptions: etnias.map((e) => ({ chave: e.id, valor: e.tipo })),
                },

                { line: 7, nome: "Dados socioeconômicos", chave: "secaoSocioeconomicos", tipo: "subtitulo" },
                { line: 8, nome: "Renda per capita", chave: "rendaPercapta", tipo: "money-brl", mensagem: "Valor em reais" },
                { line: 8, nome: "Contato da família", chave: "contatoFamilia", tipo: "text", mensagem: "(00) 00000-0000", mascara: "celular", obrigatorio: true },
                { line: 9, nome: "Sou pessoa com deficiência", chave: "deficiente", tipo: "boolean" },
                {
                    line: 9, nome: "Qual deficiência", chave: "tipoDeficiencia", tipo: "text", mensagem: "Descreva a deficiência",
                    obrigatorio: true, oculto: !dadosPreenchidos?.deficiente,
                },

                { line: 10, nome: "Endereço", chave: "secaoEndereco", tipo: "subtitulo" },
                { line: 11, nome: "CEP", chave: "cep", tipo: "text", mensagem: "00000-000", mascara: "cep", obrigatorio: true },
                { line: 11, nome: "Rua", chave: "rua", tipo: "text", mensagem: "Rua", obrigatorio: true },
                { line: 11, nome: "Número", chave: "numero", tipo: "text", mensagem: "Número", obrigatorio: true },
                { line: 12, nome: "Complemento", chave: "complemento", tipo: "text", mensagem: "Opcional" },
                { line: 12, nome: "Bairro", chave: "bairro", tipo: "text", mensagem: "Bairro", obrigatorio: true },
                { line: 13, nome: "Cidade", chave: "cidade", tipo: "text", mensagem: "Cidade", obrigatorio: true },
                { line: 13, nome: "Estado", chave: "estado", tipo: "text", mensagem: "PE", obrigatorio: true },

                { line: 14, nome: "Documentos (opcional)", chave: "secaoDocumentos", tipo: "subtitulo" },
                {
                    line: 15, nome: `PDF, JPG ou PNG, até 5 MB cada (máx. ${MAX_ARQUIVOS} arquivos, 20 MB no total). Também podem ser enviados depois, em "Meu Cadastro".`,
                    chave: "documentos", tipo: "documento", multiple: true, accept: ".pdf,.jpg,.jpeg,.png",
                },

                { line: 16, nome: "Acesso", chave: "secaoAcesso", tipo: "subtitulo" },
                { line: 17, nome: "Senha", chave: "senha", tipo: "password", mensagem: "Mínimo de 8 caracteres", obrigatorio: true },
                { line: 17, nome: "Repetir senha", chave: "repetirSenha", tipo: "password", mensagem: "Repita a senha", obrigatorio: true },
            ],
            acoes: [], // o botão "Criar Conta" fica abaixo dos termos de uso
        },
    }), [cursos, etnias, carregandoListas, dadosPreenchidos?.deficiente]);

    const validar = (): string[] => {
        const f = dadosPreenchidos;
        const erros: string[] = [];
        if (!texto(f.nome)) erros.push("Informe o nome");
        if (!validarCPF(f.cpf)) erros.push("CPF inválido");
        if (!telefoneValido(f.telefone)) erros.push("Telefone: use o formato (00) 00000-0000");
        if (!texto(f.email)) erros.push("Informe o e-mail");
        else if (texto(f.email) !== texto(f.repetirEmail)) erros.push("O e-mail e a confirmação não correspondem");
        if (!texto(f.matricula)) erros.push("Informe a matrícula");
        if (!f.cursoId) erros.push("Selecione o curso");
        if (!f.tipoEtniaId) erros.push("Selecione a etnia");
        if (typeof f.rendaPercapta === "number" && f.rendaPercapta < 0) erros.push("A renda não pode ser negativa");
        if (!telefoneValido(f.contatoFamilia)) erros.push("Contato da família: use o formato (00) 00000-0000");
        if (f.deficiente && !texto(f.tipoDeficiencia)) erros.push("Informe qual deficiência");
        if (!/^\d{5}-\d{3}$/.test(f.cep || "")) erros.push("CEP inválido");
        if (texto(f.rua).length < 3) erros.push("A rua deve ter pelo menos 3 caracteres");
        if (!texto(f.numero)) erros.push("Informe o número");
        if (texto(f.bairro).length < 3) erros.push("O bairro deve ter pelo menos 3 caracteres");
        if (texto(f.cidade).length < 3) erros.push("A cidade deve ter pelo menos 3 caracteres");
        if (texto(f.estado).length < 2) erros.push("Informe o estado");
        if ((f.senha || "").length < 8) erros.push("A senha deve ter pelo menos 8 caracteres");
        else if (f.senha !== f.repetirSenha) erros.push("A senha e a confirmação não correspondem");

        const arquivos: File[] = Array.isArray(f.documentos) ? f.documentos : [];
        arquivos.forEach((a) => {
            if (!TIPOS_ARQUIVO.includes(a.type)) erros.push(`"${a.name}": apenas PDF, JPG e PNG são permitidos`);
            else if (a.size > MAX_ARQUIVO_BYTES) erros.push(`"${a.name}" é maior que 5 MB`);
        });
        if (arquivos.length > MAX_ARQUIVOS) erros.push(`Envie no máximo ${MAX_ARQUIVOS} arquivos`);
        if (arquivos.reduce((t, a) => t + a.size, 0) > MAX_TOTAL_BYTES) erros.push("O total dos arquivos não pode passar de 20 MB");
        return erros;
    };

    // Monta o EstudanteRequest esperado pelo backend
    const montarDados = () => {
        const f = dadosPreenchidos;
        const vazioParaNull = (v: any) => (texto(v) ? texto(v) : null);
        return {
            nome: texto(f.nome),
            nomeSocial: vazioParaNull(f.nomeSocial),
            cpf: f.cpf,
            email: texto(f.email),
            senha: f.senha,
            telefone: f.telefone,
            matricula: texto(f.matricula),
            cursoId: Number(f.cursoId),
            tipoEtniaId: Number(f.tipoEtniaId),
            rendaPercapta: typeof f.rendaPercapta === "number" ? f.rendaPercapta : null,
            contatoFamilia: f.contatoFamilia,
            deficiente: Boolean(f.deficiente),
            tipoDeficiencia: f.deficiente ? vazioParaNull(f.tipoDeficiencia) : null,
            endereco: {
                cep: f.cep,
                rua: texto(f.rua),
                numero: texto(f.numero),
                // @Size(min = 1) no backend: string vazia é rejeitada, então envia null
                complemento: vazioParaNull(f.complemento),
                bairro: texto(f.bairro),
                cidade: texto(f.cidade),
                estado: texto(f.estado),
            },
        };
    };

    const enviar = async () => {
        if (enviando) return;
        setErrorMessage("");
        setErrosCampos([]);

        if (!termosUso) {
            setErrorMessage("Você deve ler e aceitar os Termos de Uso antes de criar uma conta");
            return;
        }

        const erros = validar();
        if (erros.length > 0) {
            setErrosCampos(erros);
            setErrorMessage("Corrija os seguintes campos:");
            toast.error("Corrija os campos indicados");
            return;
        }

        const multipart = new FormData();
        multipart.append("dados", new Blob([JSON.stringify(montarDados())], { type: "application/json" }));
        ((dadosPreenchidos.documentos ?? []) as File[]).forEach((arquivo) => multipart.append("arquivos", arquivo, arquivo.name));

        setEnviando(true);
        const toastId = toast.loading("Criando conta...", { position: "top-right" });
        try {
            // axios define o Content-Type multipart (com boundary) sozinho a partir do FormData
            await axios.post(`${API_BASE_URL}/usuario/estudante`, multipart, { withCredentials: true });
            toast.dismiss(toastId);
            await Swal.fire({
                title: "Conta criada com sucesso!",
                html: "Se você receber um e-mail de confirmação, clique no link para ativar a conta.<br/>Depois, faça login com seu e-mail e senha.",
                icon: "success",
                confirmButtonText: "Ir para o login",
                confirmButtonColor: "#972E3F",
            });
            router.push("/login");
        } catch (error: any) {
            toast.dismiss(toastId);
            const status = error?.response?.status;
            const data = error?.response?.data;
            if (status === 400 && data?.errors) {
                // Erros de validação do backend: { errors: { campo: mensagem } }, endereço vem como "endereco.cep"
                setErrosCampos(Object.entries(data.errors as Record<string, string>)
                    .map(([campo, msg]) => `${campo.replace(/^endereco\./, "")}: ${msg}`));
                setErrorMessage("Alguns dados foram recusados pelo servidor:");
            } else if (status === 409) {
                setErrorMessage(data?.message || "CPF, e-mail ou matrícula já cadastrados.");
            } else if (error?.code === "ERR_NETWORK") {
                setErrorMessage("Falha na conexão com o servidor.");
            } else {
                setErrorMessage(data?.message || data?.mensagem || "Erro ao criar a conta. Tente novamente.");
            }
            toast.error("Não foi possível criar a conta", { position: "top-right" });
        } finally {
            setEnviando(false);
        }
    };

    // Enter dentro do formulário do <Cadastro> dispara "salvar"
    const chamarFuncao = (nomeFuncao = "") => {
        if (nomeFuncao === "salvar") enviar();
    };

    // Preenche rua/bairro/cidade/estado a partir do CEP (ViaCEP via /api/cep)
    const preencherEndereco = useCallback((name: string, value: string) => {
        setDadosPreenchidos((prev: any) => ({ ...prev, [name]: value }));
    }, []);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-gray-50">
            <div className="w-full max-w-5xl m-12 bg-white rounded-lg shadow-md">
                <div className="p-8">
                    <div className="text-center mb-4">
                        <h2 className="text-3xl font-bold text-extra-50">Cadastro de Estudante</h2>
                        <p className="text-extra-100 mt-2">Sistema de Gestão Universitária · PRAE</p>
                    </div>

                    <Cadastro
                        estrutura={estrutura}
                        dadosPreenchidos={dadosPreenchidos}
                        setDadosPreenchidos={setDadosPreenchidos}
                        chamarFuncao={chamarFuncao}
                    />

                    <div className="px-6">
                        <EnderecoFields
                            cepValue={dadosPreenchidos?.cep || ""}
                            values={dadosPreenchidos}
                            onFieldChange={preencherEndereco}
                        />
                    </div>

                    <div className="px-6 space-y-6">
                        <div className="flex items-start space-x-3">
                            <div className="flex items-center h-5 mt-1">
                                <input type="checkbox" name="termosUso" id="termosUso" checked={termosUso}
                                    onChange={(e) => setTermosUso(e.target.checked)}
                                    className="w-4 h-4 text-extra-50 border-gray-300 rounded focus:ring-extra-50" />
                            </div>
                            <label htmlFor="termosUso" className="text-sm text-gray-700">
                                Concordo com os <Link href="/conta/criar-conta/termos-de-uso" target="_blank" rel="noopener noreferrer" className="text-extra-50 hover:underline font-medium">Termos de Uso</Link> e
                                a <Link href="/conta/criar-conta/termos-de-uso#aviso-de-privacidade" target="_blank" rel="noopener noreferrer" className="text-extra-50 hover:underline font-medium">Política de Privacidade</Link>
                            </label>
                        </div>

                        {errorMessage && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <p className="text-red-600 text-sm">{errorMessage}</p>
                                {errosCampos.length > 0 && (
                                    <ul className="list-disc list-inside text-red-600 text-sm mt-2">
                                        {errosCampos.map((erro, i) => <li key={i}>{erro}</li>)}
                                    </ul>
                                )}
                            </div>
                        )}

                        <div className="flex justify-end">
                            <button type="button" onClick={enviar} disabled={enviando}
                                className="bg-extra-150 hover:bg-extra-50 text-white px-4 py-2 rounded text-body-medium disabled:opacity-50">
                                {enviando ? "Enviando..." : "Criar Conta"}
                            </button>
                        </div>

                        <div className="text-center">
                            <p className="text-gray-600 text-sm">
                                Já possui uma conta?{" "}
                                <Link href="/login" className="text-extra-50 hover:underline font-medium">Faça login</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
