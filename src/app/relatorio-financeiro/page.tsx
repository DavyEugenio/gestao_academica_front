"use client";
import { useAuth } from "@/components/AuthProvider/AuthProvider";
import RelatorioFinanceiro from "./RelatorioFinanceiro";

// Rota pública. Logado, a página fica no layout da PRAE e a migalha segue a navegação da PRAE.
const PageRelatorioFinanceiro = () => {
  const { isAuthenticated } = useAuth();

  const migalha = isAuthenticated
    ? [
      { nome: "Home", link: "/home" },
      { nome: "Prae", link: "/prae" },
      { nome: "Relatório Financeiro", link: "/relatorio-financeiro" },
    ]
    : [
      { nome: "Transparência", link: null },
      { nome: "Relatório Financeiro", link: "/relatorio-financeiro" },
    ];

  return <RelatorioFinanceiro migalha={migalha} />;
};

export default PageRelatorioFinanceiro;
