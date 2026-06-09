"use client";

import { Construction } from "lucide-react";

export function PipelineSection() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
      <Construction className="w-16 h-16 mb-4 opacity-30" />
      <h2 className="text-xl font-semibold text-foreground mb-2">Funil de Vendas</h2>
      <p className="text-sm max-w-md text-center">
        Módulo em desenvolvimento. Em breve você poderá gerenciar seu funil de vendas diretamente aqui.
      </p>
    </div>
  );
}
