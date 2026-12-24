export interface EvidenciaQualidade {
  tipo:
    | "MASCARA_ESQUECIDA"
    | "DESCONEXAO_NEGOCIO"
    | "TERMO_ESTRANGEIRO"
    | "NOME_TERCEIROS"
    | "VAGO_GENERICO";
  trecho_ou_detalhe: string;
  explicacao: string;
}

export interface PrazoCritico {
  categoria:
    | "VIGENCIA_FIDELIDADE"
    | "PAGAMENTO_REAJUSTE"
    | "CANCELAMENTO_AVISO_PREVIO"
    | "ENTREGA_GARANTIA"
    | "OMISSAO_DE_PRAZO";
  titulo: string;
  prazo_encontrado: string;
  impacto_pratico: string;
}

export interface PontoAtencao {
  tema:
    | "MULTA_PENALIDADE"
    | "ISENCAO_RESPONSABILIDADE"
    | "DADOS_PESSOAIS_LGPD"
    | "TAXA_OCULTA_LIMITACAO";
  gravidade: "BAIXA" | "MEDIA" | "ALTA";
  titulo: string;
  explicacao_simples: string;
  trecho_referencia: string;
}

export interface InconsistenciaLei {
  tipo:
    | "CONTRADICAO_INTERNA"
    | "ALERTA_CDC"
    | "ALERTA_CODIGO_CIVIL"
    | "ALERTA_LGPD"
    | "ALERTA_MARCO_CIVIL";
  base_legal: string;
  descricao: string;
}

export interface ResultadoAnalise {
  legibilidade: {
    documento_legivel: boolean;
    motivo_ilegibilidade: string | null;
  };
  resumo_executivo: {
    tipo_documento: string;
    fornecedor_identificado: string;
    o_que_esta_sendo_entregue: string;
  };
  auditoria_qualidade_ia: {
    classificacao: "PERSONALIZADO" | "GENERICO_PADRAO" | "IA_OU_COPIA_E_COLA";
    nivel_alerta: "VERDE" | "AMARELO" | "VERMELHO";
    resumo_auditoria: string;
    evidencias_encontradas: EvidenciaQualidade[];
  };
  prazos_criticos: PrazoCritico[];
  pontos_atencao_ressalvas: PontoAtencao[];
  inconsistencias_e_leis: InconsistenciaLei[];
  perguntas_para_vendedor: string[];
  aviso_legal_fixo: string;
}
