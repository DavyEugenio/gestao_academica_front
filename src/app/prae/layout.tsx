'use client';

import React from "react";
import ClientWrapper from "@/components/AuthProvider/ClientWrapper";
import { usePraeLayoutConfig } from "./usePraeLayoutConfig";

export default function PraeLayout({ children }: { children: React.ReactNode }) {
  const layoutConfig = usePraeLayoutConfig();

  return <ClientWrapper layoutConfig={layoutConfig}>{children}</ClientWrapper>;
}
