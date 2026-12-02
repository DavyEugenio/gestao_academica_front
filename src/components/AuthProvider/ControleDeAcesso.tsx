"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useAuth } from "@/components/AuthProvider/AuthProvider";
import { isRotaPublica, podeAcessar, rotaInicial } from "@/utils/permissoesRotas";

export default function ControleDeAcesso({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, isLoading, session } = useAuth();

  const publica = isRotaPublica(pathname);
  const roles = session?.roles ?? [];
  const permitido = publica || (isAuthenticated && podeAcessar(pathname, roles));

  useEffect(() => {
    if (publica || isLoading || permitido) return;
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }
    toast.error("Você não tem permissão para acessar esta página.", { position: "top-left", toastId: "sem-permissao" });
    router.replace(rotaInicial(roles));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, publica, isLoading, permitido, isAuthenticated]);

  if (publica) return <>{children}</>;
  if (isLoading || !permitido) return null;
  return <>{children}</>;
}
