import { lookup } from "node:dns";
import { request as httpRequest, type IncomingMessage } from "node:http";
import { request as httpsRequest } from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";
import { brotliDecompressSync, gunzipSync } from "node:zlib";

/** Erro cuja mensagem pode ser mostrada ao usuário. */
export class ErroUsuario extends Error {
  constructor(message: string, public status = 422) {
    super(message);
  }
}

const LIMITE_BYTES = 2 * 1024 * 1024;
const MAX_REDIRECIONAMENTOS = 3;

// Faixas IPv4 que não são internet pública
const bloqueadosV4 = new BlockList();
for (const [rede, prefixo] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24],
  ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24],
  ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) {
  bloqueadosV4.addSubnet(rede, prefixo, "ipv4");
}

// Em IPv6, só aceitamos endereços globais (2000::/3), menos as faixas especiais
const globaisV6 = new BlockList();
globaisV6.addSubnet("2000::", 3, "ipv6");
const especiaisV6 = new BlockList();
especiaisV6.addSubnet("2001::", 23, "ipv6");
especiaisV6.addSubnet("2001:db8::", 32, "ipv6");
especiaisV6.addSubnet("2002::", 16, "ipv6");

export function ipEhPublico(ip: string): boolean {
  const versao = isIP(ip);
  if (versao === 4) return !bloqueadosV4.check(ip, "ipv4");
  if (versao === 6) return globaisV6.check(ip, "ipv6") && !especiaisV6.check(ip, "ipv6");
  return false;
}

// O IP é validado no mesmo momento em que a conexão é feita,
// para que o DNS não possa mudar entre a checagem e o acesso.
const lookupSeguro: LookupFunction = (host, opcoes, callback) => {
  lookup(host, { all: true }, (erro, enderecos) => {
    if (erro) return callback(erro, "", 4);
    if (!enderecos.length || enderecos.some((e) => !ipEhPublico(e.address))) {
      return callback(new ErroUsuario("Endereço não permitido por motivos de segurança."), "", 4);
    }
    if (opcoes.all) return callback(null, enderecos);
    callback(null, enderecos[0].address, enderecos[0].family);
  });
};

export function validarUrl(texto: string): URL {
  let url: URL;
  try {
    url = new URL(texto.trim());
  } catch {
    throw new ErroUsuario("O link não é válido. Verifique se começa com https://");
  }
  const portaPadrao = url.port === ""; // vazio = 80 ou 443
  if (!["http:", "https:"].includes(url.protocol) || !portaPadrao || url.username || url.password) {
    throw new ErroUsuario("Use um link público comum, começando com http:// ou https://");
  }
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) && !ipEhPublico(host)) {
    throw new ErroUsuario("Endereço não permitido por motivos de segurança.");
  }
  return url;
}

function requisitar(url: URL, signal: AbortSignal): Promise<IncomingMessage> {
  const request = url.protocol === "https:" ? httpsRequest : httpRequest;
  return new Promise((resolve, reject) => {
    request(
      url,
      {
        lookup: lookupSeguro,
        signal,
        agent: false,
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; RadarDeContratos/1.0)",
          Accept: "text/html,text/plain",
          "Accept-Encoding": "identity",
        },
      },
      resolve
    )
      .on("error", reject)
      .end();
  });
}

async function lerCorpo(res: IncomingMessage): Promise<string> {
  const partes: Buffer[] = [];
  let total = 0;
  for await (const parte of res) {
    total += (parte as Buffer).length;
    if (total > LIMITE_BYTES) {
      throw new ErroUsuario("A página é grande demais. Copie o trecho do contrato e cole como texto.");
    }
    partes.push(parte as Buffer);
  }
  let corpo: Buffer = Buffer.concat(partes);
  // Alguns sites comprimem a resposta mesmo sem pedirmos
  const compressao = res.headers["content-encoding"];
  if (compressao === "gzip") corpo = gunzipSync(corpo, { maxOutputLength: LIMITE_BYTES });
  if (compressao === "br") corpo = brotliDecompressSync(corpo, { maxOutputLength: LIMITE_BYTES });

  const charset = /charset=["']?([\w-]+)/i.exec(res.headers["content-type"] ?? "")?.[1];
  try {
    return new TextDecoder(charset ?? "utf-8").decode(corpo);
  } catch {
    return new TextDecoder().decode(corpo);
  }
}

export async function baixarPagina(endereco: string): Promise<string> {
  const signal = AbortSignal.timeout(12_000);
  let url = validarUrl(endereco);

  for (let salto = 0; salto <= MAX_REDIRECIONAMENTOS; salto++) {
    const res = await requisitar(url, signal);
    const status = res.statusCode ?? 0;

    if (status >= 300 && status < 400 && res.headers.location) {
      res.destroy();
      url = validarUrl(new URL(res.headers.location, url).toString()); // checa de novo
      continue;
    }
    if (status < 200 || status >= 300) {
      res.destroy();
      throw new ErroUsuario(`O site não permitiu a leitura (código ${status}). Copie o texto e cole.`);
    }
    if (!/text\/(html|plain)/i.test(res.headers["content-type"] ?? "")) {
      res.destroy();
      throw new ErroUsuario("Esse link não é uma página de texto. Copie o conteúdo e cole.");
    }
    return lerCorpo(res);
  }
  throw new ErroUsuario("O link redireciona vezes demais.");
}
