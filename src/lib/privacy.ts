export interface MapaAnonimizacao {
  textoAnonimizado: string;
  mapa: Record<string, string>;
}

export function anonimizarTexto(texto: string): MapaAnonimizacao {
  const mapa: Record<string, string> = {};
  let contador = 1;
  let textoProcessado = texto;

  const substituir = (regex: RegExp, prefixo: string) => {
    textoProcessado = textoProcessado.replace(regex, (match) => {
      // Evita mascarar dados genéricos de exemplo
      if (match.includes("000.000.000") || match.includes("111.111.111")) {
        return match;
      }
      const token = `[${prefixo}_${contador++}]`;
      mapa[token] = match;
      return token;
    });
  };

  // Mascara CPF (000.000.000-00)
  substituir(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, "CPF");

  // Mascara E-mails pessoais
  substituir(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, "EMAIL");

  // Mascara Telefones brasileiros ((XX) XXXXX-XXXX ou similar)
  substituir(/\(?\d{2}\)?\s?9?\d{4}-?\d{4}\b/g, "TELEFONE");

  return { textoAnonimizado: textoProcessado, mapa };
}

export function restaurarDadosNoJson<T>(objeto: T, mapa: Record<string, string>): T {
  if (Object.keys(mapa).length === 0) return objeto;

  let jsonString = JSON.stringify(objeto);
  for (const [token, valorOriginal] of Object.entries(mapa)) {
    jsonString = jsonString.split(token).join(valorOriginal);
  }
  return JSON.parse(jsonString) as T;
}
