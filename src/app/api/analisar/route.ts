import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";
import { baixarPagina, ErroUsuario } from "@/lib/url-segura";
import { anonimizarTexto, restaurarDadosNoJson } from "@/lib/privacy";
import { ResultadoAnalise } from "@/types/analise";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Limites do servidor (a tela pode ser burlada, o servidor não)
const MAX_CARACTERES = 100_000; // cerca de 30 páginas
const MAX_BASE64 = 4_200_000; // imagem de ~3 MB; a Vercel aceita até 4,5 MB
const TIPOS_IMAGEM = ["image/jpeg", "image/png", "image/webp"];

function validarTamanho(texto: string) {
  if (texto.length > MAX_CARACTERES) {
    throw new ErroUsuario(
      "O documento passa de 30 páginas (aprox.). Envie em partes.",
      413
    );
  }
}

function extrairTextoDeHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<header[\s\S]*?<\/header>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      throw new ErroUsuario("Pedido inválido.", 400);
    }
    const { texto, imagemBase64, mimeType, url } = body as Record<string, unknown>;

    const enviados = [texto, imagemBase64, url].filter(Boolean);
    if (enviados.length !== 1 || typeof enviados[0] !== "string") {
      throw new ErroUsuario("Envie apenas um: texto, imagem ou link.", 400);
    }
    if (typeof texto === "string") validarTamanho(texto);
    if (typeof imagemBase64 === "string") {
      if (typeof mimeType !== "string" || !TIPOS_IMAGEM.includes(mimeType)) {
        throw new ErroUsuario("Envie uma imagem JPG, PNG ou WebP.", 400);
      }
      if (imagemBase64.length > MAX_BASE64) {
        throw new ErroUsuario("A imagem passa de 3 MB.", 413);
      }
    }

    const promptPath = path.join(process.cwd(), "prompts", "system_prompt_v1.xml");
    const systemPrompt = fs.readFileSync(promptPath, "utf-8");

    let textoFinalParaAnalise = typeof texto === "string" ? texto : null;

    if (typeof url === "string" && url) {
      let html: string;
      try {
        html = await baixarPagina(url);
      } catch (erro) {
        if (erro instanceof ErroUsuario) throw erro;
        throw new ErroUsuario(
          "Não foi possível acessar o link. Copie o texto da página e cole."
        );
      }
      const textoLimpo = extrairTextoDeHtml(html);
      if (textoLimpo.length < 250) {
        throw new ErroUsuario(
          "Não encontramos texto suficiente nesse link. Copie o texto e cole."
        );
      }
      validarTamanho(textoLimpo); // avisa em vez de cortar em silêncio
      textoFinalParaAnalise = textoLimpo;
    }

    let mapaPrivacidade: Record<string, string> = {};
    const contents: Array<
      string | { inlineData: { data: string; mimeType: string } }
    > = [];

    if (textoFinalParaAnalise) {
      const { textoAnonimizado, mapa } = anonimizarTexto(textoFinalParaAnalise);
      mapaPrivacidade = mapa;
      contents.push(
        `Analise o documento abaixo e retorne exclusivamente o JSON seguindo o schema:\n\n${textoAnonimizado}`
      );
    }

    if (typeof imagemBase64 === "string" && typeof mimeType === "string") {
      contents.push({
        inlineData: {
          data: imagemBase64,
          mimeType,
        },
      });
      contents.push(
        "Analise a imagem deste documento e retorne exclusivamente o JSON seguindo o schema."
      );
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.1,
        responseMimeType: "application/json",
      },
    });

    if (!response.text) {
      throw new Error("A IA não retornou uma resposta em texto.");
    }

    const resultadoBruto: ResultadoAnalise = JSON.parse(response.text);
    const resultadoFinal = restaurarDadosNoJson(resultadoBruto, mapaPrivacidade);

    return NextResponse.json(resultadoFinal);
  } catch (error: unknown) {
    if (error instanceof ErroUsuario) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    // O detalhe fica só no log do servidor, sem o conteúdo do documento
    console.error(
      "Erro na análise contratual:",
      error instanceof Error ? error.name : "desconhecido"
    );
    return NextResponse.json(
      { error: "Não conseguimos concluir a análise. Tente novamente." },
      { status: 500 }
    );
  }
}
