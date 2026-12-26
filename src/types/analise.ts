import { z } from "zod";

// Molde único do relatório: espelha o JSON Schema de prompts/system_prompt_v1.xml.
// Os tipos TypeScript saem daqui, então molde e tipos nunca divergem.

const texto = z.string().trim().min(1);

export const AVISO_LEGAL =
  "Esta análise tem caráter estritamente informativo e preventivo com base no texto fornecido. A decisão final é sua. Este relatório não substitui uma consulta jurídica com um advogado.";

const evidencia = z.object({
  tipo: z.enum(["MASCARA_ESQUECIDA", "DESCONEXAO_NEGOCIO", "TERMO_ESTRANGEIRO", "NOME_TERCEIROS", "VAGO_GENERICO"]),
  trecho_ou_detalhe: texto,
  explicacao: texto,
});

const prazo = z.object({
  categoria: z.enum(["VIGENCIA_FIDELIDADE", "PAGAMENTO_REAJUSTE", "CANCELAMENTO_AVISO_PREVIO", "ENTREGA_GARANTIA", "OMISSAO_DE_PRAZO"]),
  titulo: texto,
  prazo_encontrado: texto,
  impacto_pratico: texto,
});

const ponto = z.object({
  tema: z.enum(["MULTA_PENALIDADE", "ISENCAO_RESPONSABILIDADE", "DADOS_PESSOAIS_LGPD", "TAXA_OCULTA_LIMITACAO"]),
  gravidade: z.enum(["BAIXA", "MEDIA", "ALTA"]),
  titulo: texto,
  explicacao_simples: texto,
  trecho_referencia: z.string(),
});

const inconsistencia = z.object({
  tipo: z.enum(["CONTRADICAO_INTERNA", "ALERTA_CDC", "ALERTA_CODIGO_CIVIL", "ALERTA_LGPD", "ALERTA_MARCO_CIVIL"]),
  base_legal: texto,
  descricao: texto,
});

export const esquemaLegibilidade = z.object({
  legibilidade: z.object({
    documento_legivel: z.boolean(),
    motivo_ilegibilidade: z.string().nullable().default(null),
  }),
});

export const esquemaResultado = esquemaLegibilidade.extend({
  resumo_executivo: z.object({
    tipo_documento: texto,
    fornecedor_identificado: texto,
    o_que_esta_sendo_entregue: texto,
  }),
  auditoria_qualidade_ia: z.object({
    classificacao: z.enum(["PERSONALIZADO", "GENERICO_PADRAO", "IA_OU_COPIA_E_COLA"]),
    nivel_alerta: z.enum(["VERDE", "AMARELO", "VERMELHO"]),
    resumo_auditoria: texto,
    evidencias_encontradas: z.array(evidencia),
  }),
  prazos_criticos: z.array(prazo),
  pontos_atencao_ressalvas: z.array(ponto),
  inconsistencias_e_leis: z.array(inconsistencia),
  perguntas_para_vendedor: z.array(texto).min(1),
  // O aviso é sempre o nosso, não importa o que a IA escreva
  aviso_legal_fixo: z.unknown().transform(() => AVISO_LEGAL),
});

export type ResultadoAnalise = z.infer<typeof esquemaResultado>;
export type EvidenciaQualidade = z.infer<typeof evidencia>;
export type PrazoCritico = z.infer<typeof prazo>;
export type PontoAtencao = z.infer<typeof ponto>;
export type InconsistenciaLei = z.infer<typeof inconsistencia>;
