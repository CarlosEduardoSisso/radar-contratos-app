/** Lê PDF e DOCX no próprio aparelho: o arquivo nunca é enviado. */
export const MAX_MB = 15;
export const MAX_PAGINAS = 30;
const MAX_CARACTERES = 100_000; // mesmo limite do servidor

/** Erro cuja mensagem pode ser mostrada ao usuário. */
export class ErroArquivo extends Error {}

export interface TextoExtraido {
  texto: string;
  aviso: string | null;
}

async function lerPdf(dados: ArrayBuffer): Promise<TextoExtraido> {
  // Versão "legacy": funciona também em celulares mais antigos
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString();

  const tarefa = pdfjs.getDocument({ data: dados });
  try {
    const pdf = await tarefa.promise;
    if (pdf.numPages > MAX_PAGINAS) {
      throw new ErroArquivo(
        `O PDF tem ${pdf.numPages} páginas. O limite é de ${MAX_PAGINAS}.`
      );
    }
    const paginas: string[] = [];
    const semTexto: number[] = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const conteudo = await (await pdf.getPage(n)).getTextContent();
      const texto = conteudo.items
        .map((i) => ("str" in i ? i.str + (i.hasEOL ? "\n" : "") : ""))
        .join("")
        .trim();
      if (texto.length < 30) semTexto.push(n);
      paginas.push(texto);
    }
    if (semTexto.length === pdf.numPages) {
      throw new ErroArquivo(
        "Este PDF parece ser escaneado (páginas em formato de foto). Ainda não lemos esse tipo."
      );
    }
    return {
      texto: paginas.join("\n\n").trim(),
      aviso: semTexto.length
        ? `Atenção: quase não há texto nas páginas ${semTexto.join(", ")}. Elas podem ser imagens e ficar fora da análise.`
        : null,
    };
  } catch (erro) {
    if (erro instanceof ErroArquivo) throw erro;
    if (erro instanceof Error && erro.name === "PasswordException") {
      throw new ErroArquivo("Este PDF tem senha. Envie uma cópia sem senha.");
    }
    throw new ErroArquivo("Não foi possível abrir o PDF. Ele pode estar danificado.");
  } finally {
    await tarefa.destroy();
  }
}

async function lerDocx(dados: ArrayBuffer): Promise<TextoExtraido> {
  const { default: mammoth } = await import("mammoth");
  try {
    const { value } = await mammoth.extractRawText({ arrayBuffer: dados });
    return { texto: value.trim(), aviso: null };
  } catch {
    throw new ErroArquivo("Não foi possível abrir o arquivo do Word.");
  }
}

export async function extrairTexto(arquivo: File): Promise<TextoExtraido> {
  const nome = arquivo.name.toLowerCase();
  if (!nome.endsWith(".pdf") && !nome.endsWith(".docx")) {
    throw new ErroArquivo("Envie um arquivo PDF ou DOCX.");
  }
  if (arquivo.size > MAX_MB * 1024 * 1024) {
    throw new ErroArquivo(`O arquivo passa de ${MAX_MB} MB.`);
  }
  const dados = await arquivo.arrayBuffer();
  const resultado = nome.endsWith(".pdf") ? await lerPdf(dados) : await lerDocx(dados);

  if (resultado.texto.length < 30) {
    throw new ErroArquivo("Não encontramos texto nesse arquivo.");
  }
  if (resultado.texto.length > MAX_CARACTERES) {
    throw new ErroArquivo("O documento é longo demais para uma análise só. Envie em partes.");
  }
  return resultado;
}
