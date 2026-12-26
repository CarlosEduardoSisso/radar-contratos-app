"use client";

import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { ErroArquivo, extrairTexto, MAX_MB, MAX_PAGINAS } from "@/lib/extrair-arquivo";

export function LeitorArquivo({ onTexto }: { onTexto: (texto: string) => void }) {
  const [lendo, setLendo] = useState(false);
  const [nome, setNome] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const ler = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0];
    e.target.value = ""; // permite escolher o mesmo arquivo de novo
    if (!arquivo) return;
    setMensagem(null);
    setNome(null);
    onTexto(""); // nunca mistura com o arquivo anterior
    setLendo(true);
    try {
      const { texto, aviso } = await extrairTexto(arquivo);
      onTexto(texto);
      setNome(arquivo.name);
      setMensagem(aviso);
    } catch (erro) {
      setMensagem(
        erro instanceof ErroArquivo ? erro.message : "Não foi possível ler o arquivo."
      );
    } finally {
      setLendo(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="w-full border-2 border-dashed border-slate-300 hover:border-blue-500 focus-within:border-blue-600 rounded-2xl p-6 flex flex-col items-center gap-2 cursor-pointer bg-slate-50/50 text-center">
        <input
          type="file"
          accept=".pdf,.docx"
          onChange={ler}
          disabled={lendo}
          className="sr-only"
        />
        {lendo ? (
          <Loader2 className="h-6 w-6 text-blue-600 animate-spin" />
        ) : (
          <Upload className="h-6 w-6 text-blue-600" />
        )}
        <span className="text-sm font-semibold text-slate-800">
          {lendo ? "Lendo no seu aparelho..." : (nome ?? "Escolher PDF ou Word (DOCX)")}
        </span>
        <span className="text-xs text-slate-500">
          Até {MAX_PAGINAS} páginas e {MAX_MB} MB. O arquivo não sai do seu aparelho.
        </span>
      </label>
      {mensagem && <p className="text-sm text-amber-800">{mensagem}</p>}
    </div>
  );
}
