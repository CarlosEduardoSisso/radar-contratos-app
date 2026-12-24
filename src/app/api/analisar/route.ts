import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";
import { anonimizarTexto, restaurarDadosNoJson } from "@/lib/privacy";
import { ResultadoAnalise } from "@/types/analise";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

function validarUrlSegura(urlString: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(urlString.trim());
  } catch {
    throw new Error("O link informado não é uma URL válida. Verifique se começa com https://");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Apenas links HTTP ou HTTPS são permitidos.");
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host.startsWith("192.168.") ||
    host.startsWith("10.") ||
    host.startsWith("172.") ||
    host.endsWith(".local")
  ) {
    throw new Error("Endereço não permitido por motivos de segurança.");
  }

  return parsed;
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
    const body = await req.json();
    const { texto, imagemBase64, mimeType, url } = body;

    if (!texto && !imagemBase64 && !url) {
      return NextResponse.json(
        { error: "Envie o texto do contrato, uma imagem ou um link para análise." },
        { status: 400 }
      );
    }

    const promptPath = path.join(process.cwd(), "prompts", "system_prompt_v1.xml");
    const systemPrompt = fs.readFileSync(promptPath, "utf-8");

    let textoFinalParaAnalise: string | null = texto || null;

    if (url) {
      const urlSegura = validarUrlSegura(url);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      try {
        const pageRes = await fetch(urlSegura.toString(), {
          signal: controller.signal,
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            Accept: "text/html,application/xhtml+xml",
          },
        });

        clearTimeout(timeoutId);

        if (!pageRes.ok) {
          return NextResponse.json(
            {
              error: `O site bloqueou ou não permitiu a leitura automática (Código ${pageRes.status}). Copie o texto da página e cole na aba "Colar Texto".`,
            },
            { status: 422 }
          );
        }

        const html = await pageRes.text();
        const textoLimpo = extrairTextoDeHtml(html);

        if (textoLimpo.length < 250) {
          return NextResponse.json(
            {
              error:
                "Não foi possível extrair texto suficiente desse link (o site pode exigir JavaScript ou bloqueou robôs). Copie o texto da página e cole na aba 'Colar Texto'.",
            },
            { status: 422 }
          );
        }

        textoFinalParaAnalise = textoLimpo.slice(0, 45000);
      } catch (fetchErr: unknown) {
        clearTimeout(timeoutId);
        const isTimeout =
          fetchErr instanceof Error && fetchErr.name === "AbortError";
        return NextResponse.json(
          {
            error: isTimeout
              ? "O site demorou muito para responder. Tente novamente ou cole o texto manualmente."
              : "Não foi possível acessar esse link automaticamente. Copie o texto da página e cole na aba 'Colar Texto'.",
          },
          { status: 422 }
        );
      }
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

    if (imagemBase64 && mimeType) {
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
    console.error("Erro na análise contratual:", error);
    const mensagem =
      error instanceof Error ? error.message : "Erro interno ao analisar documento.";
    return NextResponse.json({ error: mensagem }, { status: 500 });
  }
}