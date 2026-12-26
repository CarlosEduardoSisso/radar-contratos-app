import { esquemaLegibilidade, esquemaResultado, type ResultadoAnalise } from "@/types/analise";

export type Validacao =
  | { situacao: "ok"; resultado: ResultadoAnalise }
  | { situacao: "ilegivel"; motivo: string }
  | { situacao: "invalida"; campos: string[] };

export function validarResposta(respostaDaIa: string | undefined): Validacao {
  let dados: unknown;
  try {
    dados = JSON.parse(respostaDaIa ?? "");
  } catch {
    return { situacao: "invalida", campos: ["json"] };
  }

  // Documento ilegível pode vir com o resto vazio: checamos isso primeiro
  const leitura = esquemaLegibilidade.safeParse(dados);
  if (leitura.success && !leitura.data.legibilidade.documento_legivel) {
    return {
      situacao: "ilegivel",
      motivo:
        leitura.data.legibilidade.motivo_ilegibilidade ||
        "Não foi possível ler o documento com clareza.",
    };
  }

  const completo = esquemaResultado.safeParse(dados);
  if (completo.success) return { situacao: "ok", resultado: completo.data };
  // Só os nomes dos campos vão para o log, nunca o conteúdo
  return { situacao: "invalida", campos: completo.error.issues.map((i) => i.path.join(".")) };
}
