"use client";

import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";

const CONFIANCA_MINIMA = 60; // de 0 a 100
const LADO_MAXIMO = 2200; // pixels

/** Reduz a foto e corrige a orientação antes da leitura. */
async function prepararImagem(arquivo: File): Promise<HTMLCanvasElement> {
  const imagem = await createImageBitmap(arquivo);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.width, imagem.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(imagem.width * escala);
  canvas.height = Math.round(imagem.height * escala);
  canvas.getContext("2d")!.drawImage(imagem, 0, 0, canvas.width, canvas.height);
  imagem.close();
  return canvas;
}

/** Lê o texto da foto no próprio aparelho. A imagem não é enviada a ninguém. */
export function LeitorFoto({ onTexto }: { onTexto: (texto: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progresso, setProgresso] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const ler = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0];
    e.target.value = ""; // permite escolher a mesma foto de novo
    if (!arquivo) return;
    setErro(null);

    if (!arquivo.type.startsWith("image/") || arquivo.size > 15 * 1024 * 1024) {
      setErro("Envie uma imagem (JPG, PNG ou WebP) de até 15 MB.");
      return;
    }

    setProgresso(0);
    try {
      const canvas = await prepararImagem(arquivo);
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker(["por", "eng"], 1, {
        logger: (m) => {
          if (m.status === "recognizing text") setProgresso(Math.round(m.progress * 100));
        },
      });
      try {
        const { data } = await worker.recognize(canvas);
        if (data.confidence < CONFIANCA_MINIMA || data.text.trim().length < 30) {
          setErro(
            "Não conseguimos ler bem essa foto. Tire outra com boa luz, sem sombra e com a folha reta."
          );
          return;
        }
        onTexto(data.text.trim());
      } finally {
        await worker.terminate();
      }
    } catch {
      setErro("Não foi possível ler a imagem. Tente outra foto ou cole o texto.");
    } finally {
      setProgresso(null);
    }
  };

  return (
    <div className="space-y-2">
      <input ref={inputRef} type="file" accept="image/*" onChange={ler} className="hidden" />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={progresso !== null}
        className="w-full border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl p-6 flex flex-col items-center gap-2 cursor-pointer bg-slate-50/50"
      >
        {progresso === null ? (
          <Upload className="h-6 w-6 text-blue-600" />
        ) : (
          <Loader2 className="h-6 w-6 text-blue-600 animate-spin" />
        )}
        <span className="text-sm font-semibold text-slate-800">
          {progresso === null
            ? "Tirar foto ou escolher um print (uma página por vez)"
            : `Lendo no seu aparelho... ${progresso}%`}
        </span>
        <span className="text-xs text-slate-500">A foto não sai do seu aparelho.</span>
      </button>
      {erro && <p className="text-sm text-red-700">{erro}</p>}
    </div>
  );
}
