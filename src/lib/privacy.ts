export interface MapaAnonimizacao {
  textoAnonimizado: string;
  mapa: Record<string, string>;
}

/** Confere os dígitos verificadores, para reconhecer um CPF escrito sem pontos. */
function cpfValido(cpf: string): boolean {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  const digito = (tamanho: number) => {
    let soma = 0;
    for (let i = 0; i < tamanho; i++) soma += Number(cpf[i]) * (tamanho + 1 - i);
    return ((soma * 10) % 11) % 10;
  };
  return digito(9) === Number(cpf[9]) && digito(10) === Number(cpf[10]);
}

// Sequências repetidas (000.000.000-00) são máscaras de modelo:
// ficam visíveis para a auditoria de "copia e cola".
const ehExemplo = (valor: string) => /^(\d)\1+$/.test(valor.replace(/\D/g, ""));

export function anonimizarTexto(texto: string): MapaAnonimizacao {
  const mapa: Record<string, string> = {};
  const tokens = new Map<string, string>(); // mesmo dado, mesmo token
  const contadores: Record<string, number> = {};

  const token = (tipo: string, valor: string) => {
    let t = tokens.get(valor);
    if (!t) {
      contadores[tipo] = (contadores[tipo] ?? 0) + 1;
      t = `[${tipo}_${contadores[tipo]}]`;
      tokens.set(valor, t);
      mapa[t] = valor;
    }
    return t;
  };

  let saida = texto;
  const mascarar = (
    regex: RegExp,
    tipo: string,
    aceitar: (valor: string) => boolean = () => true
  ) => {
    // O grupo 1 (rótulo, como "RG:") é mantido; o grupo 2 é o dado mascarado
    saida = saida.replace(regex, (tudo, rotulo: string, valor: string) =>
      ehExemplo(valor) || !aceitar(valor) ? tudo : rotulo + token(tipo, valor)
    );
  };

  // CNPJ é dado da empresa, não é pessoal: guardamos para não ser confundido
  const cnpjs: string[] = [];
  saida = saida.replace(/(?<!\d)\d{2}\.?\d{3}\.?\d{3}\/\d{4}-?\d{2}(?!\d)/g, (c) => {
    cnpjs.push(c);
    return `\u0000${cnpjs.length - 1}\u0000`;
  });

  // E-mail
  mascarar(/()([\w.%+-]+@[\w-]+(?:\.[\w-]+)*\.[A-Za-z]{2,})/g, "EMAIL");

  // CPF com pontuação ou espaços
  mascarar(/()(?<!\d)(\d{3}[. ]\d{3}[. ]\d{3}[-. ]{1,2}\d{2})(?!\d)/g, "CPF");
  // CPF identificado pela palavra "CPF"
  mascarar(/(\bCPF(?:\/MF)?[^\d\n]{0,20})(\d{9}-?\d{2})(?!\d)/gi, "CPF");
  // CPF solto, sem pontos: só se os dígitos verificadores baterem
  mascarar(/()(?<!\d)(\d{11})(?!\d)/g, "CPF", cpfValido);

  // RG: reconhecido pela palavra que vem antes
  mascarar(
    /(\b(?:RG|R\.G\.|identidade)(?![A-Za-zÀ-ú])[^\d\n]{0,25}?)((?:[A-Z]{2}[- ]?)?\d{1,2}\.?\d{3}\.?\d{3}(?:-?[\dXx])?)(?!\d)/gi,
    "RG"
  );

  // Telefone identificado por rótulo (aceita sem DDD)
  mascarar(
    /(\b(?:tel(?:efone)?|fone|cel(?:ular)?|whats(?:app)?|contato)(?![A-Za-zÀ-ú])[^\d\n+(]{0,20})((?:\+?55 ?)?(?:\(?\d{2}\)? ?)?(?:9 ?)?\d{4}[- .]?\d{4})(?!\d)/gi,
    "TELEFONE"
  );
  // Telefone com DDD entre parênteses
  mascarar(/()((?:\+55 ?)?\(0?\d{2}\) ?(?:9 ?)?\d{4}[- .]?\d{4})(?!\d)/g, "TELEFONE");
  // DDD sem parênteses, com hífen no número
  mascarar(/()(?<![\d.\/-])((?:\+?55 )?\d{2} (?:9 ?)?\d{4}-\d{4})(?!\d)/g, "TELEFONE");
  // Celular escrito todo junto
  mascarar(/()(?<![\d.\/-])((?:\+?55)?[1-9]\d9\d{8})(?!\d)/g, "TELEFONE");

  saida = saida.replace(/\u0000(\d+)\u0000/g, (_, i) => cnpjs[Number(i)]);
  return { textoAnonimizado: saida, mapa };
}

/** Devolve os dados originais em todos os textos do relatório. */
export function restaurarDadosNoJson<T>(objeto: T, mapa: Record<string, string>): T {
  if (typeof objeto === "string") {
    return Object.entries(mapa).reduce<string>(
      (texto, [token, valor]) => texto.split(token).join(valor),
      objeto
    ) as T;
  }
  if (Array.isArray(objeto)) {
    return objeto.map((item) => restaurarDadosNoJson(item, mapa)) as T;
  }
  if (objeto && typeof objeto === "object") {
    return Object.fromEntries(
      Object.entries(objeto).map(([k, v]) => [k, restaurarDadosNoJson(v, mapa)])
    ) as T;
  }
  return objeto;
}
