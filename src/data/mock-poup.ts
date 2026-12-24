import { ResultadoAnalise } from "@/types/analise";

export const MOCK_ANALISE_POUP: ResultadoAnalise = {
  legibilidade: {
    documento_legivel: true,
    motivo_ilegibilidade: null,
  },
  resumo_executivo: {
    tipo_documento:
      "Termo de Aceite / Termos de Uso de clube de benefícios (versão 2026-12-10)",
    fornecedor_identificado:
      "Poup (nome da plataforma; contato@poup.app.br). Razão social, CNPJ e endereço não informados no texto.",
    o_que_esta_sendo_entregue:
      "Um clube de descontos. Ver e favoritar ofertas é grátis. Para gerar vouchers (códigos de desconto), você precisa pagar uma mensalidade, salvo isenção. Quem vende o produto ou presta o serviço é a loja parceira, não a Poup.",
  },
  auditoria_qualidade_ia: {
    classificacao: "PERSONALIZADO",
    nivel_alerta: "VERDE",
    resumo_auditoria:
      "O texto é específico e coerente com um clube de descontos: cita vouchers, PIX, Mercado Pago e indicações. Não há campos esquecidos nem nomes de outras empresas. O selo verde avalia a redação, não significa ausência de riscos.",
    evidencias_encontradas: [
      {
        tipo: "TERMO_ESTRANGEIRO",
        trecho_ou_detalhe: "'no estado em que se encontra' (cláusula 9)",
        explicacao:
          "É tradução de uma fórmula comum em termos em inglês ('as is'). É um sinal isolado, que não indica sozinho cópia sem revisão.",
      },
    ],
  },
  prazos_criticos: [
    {
      categoria: "VIGENCIA_FIDELIDADE",
      titulo: "Duração e fidelidade",
      prazo_encontrado: "Pagamento por período mensal; nenhuma fidelidade mínima prevista",
      impacto_pratico: "Você pode cancelar a assinatura a qualquer momento.",
    },
    {
      categoria: "PAGAMENTO_REAJUSTE",
      titulo: "Mensalidade e aumento de preço",
      prazo_encontrado:
        "Cobrança mensal; novo valor vale a partir do período seguinte ao aviso",
      impacto_pratico:
        "A assinatura no Mercado Pago cobra automaticamente; também há PIX mensal. O termo não informa o preço, a data de vencimento, o índice de reajuste nem com quantos dias de antecedência você será avisado.",
    },
    {
      categoria: "CANCELAMENTO_AVISO_PREVIO",
      titulo: "Cancelamento da assinatura",
      prazo_encontrado: "A qualquer momento, pelo painel, sem aviso prévio",
      impacto_pratico:
        "O efeito pode ser imediato ou no fim do período pago. O texto não diz quem escolhe nem se há devolução dos dias não usados. Encerrar a conta cancela os vouchers ainda não usados.",
    },
    {
      categoria: "CANCELAMENTO_AVISO_PREVIO",
      titulo: "Direito de arrependimento",
      prazo_encontrado:
        "Citado, mas sem prazo no termo (a lei dá 7 dias em contratações pela internet)",
      impacto_pratico:
        "Você pode desistir nesse prazo e receber o dinheiro de volta, mas o termo não explica como pedir.",
    },
    {
      categoria: "ENTREGA_GARANTIA",
      titulo: "Validade do voucher",
      prazo_encontrado: "Informada na hora em que o voucher é gerado",
      impacto_pratico:
        "Voucher vencido não pode ser reaproveitado nem trocado por dinheiro. Confira a validade antes de ir à loja.",
    },
    {
      categoria: "OMISSAO_DE_PRAZO",
      titulo: "Respostas e pagamentos da Poup",
      prazo_encontrado: "Não informado no termo",
      impacto_pratico:
        "Não há prazo para a Poup responder reclamações, atender pedidos sobre seus dados ou pagar bônus de indicação.",
    },
  ],
  pontos_atencao_ressalvas: [
    {
      tema: "TAXA_OCULTA_LIMITACAO",
      gravidade: "ALTA",
      titulo: "Você pode pagar e não encontrar ofertas úteis",
      explicacao_simples:
        "A Poup não garante ofertas, lojas ou descontos na sua região ou categoria. As ofertas podem mudar, esgotar ou sair do ar.",
      trecho_referencia: "Cláusula 9",
    },
    {
      tema: "ISENCAO_RESPONSABILIDADE",
      gravidade: "ALTA",
      titulo: "Problemas com a loja são tratados primeiro com a loja",
      explicacao_simples:
        "A Poup diz que não vende nem presta os serviços. Se a loja recusar um voucher válido, a Poup 'poderá' apurar e punir a loja, mas não promete resolver seu caso nem devolver dinheiro.",
      trecho_referencia: "Cláusulas 4 e 5",
    },
    {
      tema: "MULTA_PENALIDADE",
      gravidade: "MEDIA",
      titulo: "Pode não haver reembolso de mês já começado",
      explicacao_simples:
        "Não há multa prevista. Porém, ao encerrar a conta, você não recebe de volta períodos já iniciados, salvo nos casos garantidos por lei.",
      trecho_referencia: "Cláusulas 3 e 8",
    },
    {
      tema: "MULTA_PENALIDADE",
      gravidade: "MEDIA",
      titulo: "Sua conta pode ser bloqueada, inclusive por suspeita",
      explicacao_simples:
        "O bloqueio pode ocorrer por suspeita de fraude ou uso abusivo. O termo não prevê aviso, defesa, nem diz o que acontece com a mensalidade já paga.",
      trecho_referencia: "Cláusulas 2 e 8",
    },
    {
      tema: "ISENCAO_RESPONSABILIDADE",
      gravidade: "MEDIA",
      titulo: "A plataforma pode falhar ou ficar fora do ar",
      explicacao_simples:
        "O serviço é oferecido como está, inclusive com falhas de terceiros como o Mercado Pago. Não há promessa de desconto na mensalidade se ficar indisponível. A própria cláusula ressalva os limites do Código de Defesa do Consumidor.",
      trecho_referencia: "Cláusula 9",
    },
    {
      tema: "DADOS_PESSOAIS_LGPD",
      gravidade: "MEDIA",
      titulo: "A loja recebe dados seus, em lista aberta",
      explicacao_simples:
        "A loja acessa os dados necessários para atender você, 'como' nome e código do voucher. O termo não fala em venda de dados, mas também não detalha outros compartilhamentos nem por quanto tempo os dados são guardados. A localização só é usada se você autorizar.",
      trecho_referencia: "Cláusula 7",
    },
    {
      tema: "TAXA_OCULTA_LIMITACAO",
      gravidade: "MEDIA",
      titulo: "O preço fica fora do termo e pode mudar",
      explicacao_simples:
        "O valor está na página de assinatura e pode ser atualizado com aviso prévio. Guarde uma captura da tela com o preço e as condições.",
      trecho_referencia: "Cláusulas 3 e 10",
    },
    {
      tema: "TAXA_OCULTA_LIMITACAO",
      gravidade: "BAIXA",
      titulo: "Isenção e bônus podem ser retirados",
      explicacao_simples:
        "A isenção de mensalidade pode ser revogada. Bônus de indicação dependem de pagamento confirmado do indicado, de chave PIX em seu nome e de regras que estão fora do termo.",
      trecho_referencia: "Cláusulas 3 e 6",
    },
  ],
  inconsistencias_e_leis: [
    {
      tipo: "CONTRADICAO_INTERNA",
      base_legal: "Contradição entre as cláusulas 3 e 8; art. 47 do CDC",
      descricao:
        "A cláusula 3 nega reembolso de períodos 'pagos e utilizados'. A cláusula 8 nega de períodos 'já iniciados', o que é mais rígido. Na dúvida, a lei manda interpretar a favor do consumidor.",
    },
    {
      tipo: "ALERTA_CDC",
      base_legal: "Art. 49 do CDC; art. 5º do Decreto nº 7.962/2013",
      descricao:
        "O arrependimento é citado, mas o termo não explica o prazo de 7 dias nem como exercê-lo.",
    },
    {
      tipo: "ALERTA_CDC",
      base_legal: "Arts. 7º, parágrafo único, 14, 25 e 51, I, do CDC",
      descricao:
        "Ser intermediadora não afasta automaticamente a responsabilidade. A Poup pode responder junto com a loja, conforme sua participação no caso.",
    },
    {
      tipo: "ALERTA_CDC",
      base_legal: "Art. 51, X e XIII, do CDC",
      descricao:
        "Mudar preço ou regras por decisão só da empresa pode ser questionado. Há aviso prévio, mas sem antecedência mínima definida.",
    },
    {
      tipo: "ALERTA_CDC",
      base_legal: "Art. 6º, III, do CDC; art. 2º do Decreto nº 7.962/2013",
      descricao:
        "Vendas pela internet devem informar de forma visível o nome empresarial, CNPJ e endereço. Esses dados não aparecem no texto enviado.",
    },
    {
      tipo: "ALERTA_CODIGO_CIVIL",
      base_legal: "Arts. 3º e 4º do Código Civil; art. 14 da LGPD",
      descricao:
        "O termo aceita menores 'assistidos'. Menores de 16 anos precisam ser representados pelo responsável, não apenas assistidos. Também faltam regras específicas para dados de crianças e adolescentes.",
    },
    {
      tipo: "ALERTA_LGPD",
      base_legal: "Arts. 8º, § 4º, 9º, 18 e 41 da LGPD",
      descricao:
        "A política de privacidade é apenas mencionada. O texto não detalha compartilhamentos, tempo de guarda, todos os seus direitos nem quem é o encarregado de dados.",
    },
    {
      tipo: "ALERTA_MARCO_CIVIL",
      base_legal: "Art. 7º, VII a IX, do Marco Civil da Internet",
      descricao:
        "O consentimento para uso de dados deve ser expresso e destacado das demais cláusulas. Aqui ele aparece junto com o aceite geral do termo.",
    },
  ],
  perguntas_para_vendedor: [
    "Qual é a razão social, o CNPJ e o endereço da Poup? Podem me enviar também a Política de Privacidade?",
    "Qual é o valor da mensalidade hoje, como ele é reajustado e com quantos dias de antecedência vocês avisam sobre aumento?",
    "Como peço o arrependimento em 7 dias? Se eu cancelar depois disso, com efeito imediato, recebo de volta os dias não usados?",
    "Quais lojas e ofertas estão ativas na minha cidade hoje, e o que a Poup faz por mim se uma loja recusar um voucher válido?",
  ],
  aviso_legal_fixo:
    "Esta análise tem caráter estritamente informativo e preventivo com base no texto fornecido. A decisão final é sua. Este relatório não substitui uma consulta jurídica com um advogado.",
};
