import assert from "node:assert/strict";
import { test } from "node:test";
import { anonimizarTexto, restaurarDadosNoJson } from "../src/lib/privacy";

// Todos os dados abaixo são fictícios
const sensiveis = [
  ["CPF: 529.982.247-25", "529.982.247-25"],
  ["inscrito sob o 52998224725.", "52998224725"],
  ["CPF nº 12345678901", "12345678901"],
  ["RG MG-12.345.678", "MG-12.345.678"],
  ["portador da identidade 12.345.678-9", "12.345.678-9"],
  ["fale com maria.silva@exemplo.com.br.", "maria.silva@exemplo.com.br"],
  ["ligue (38) 99999-1234", "(38) 99999-1234"],
  ["ligue +55 38 99999-1234", "+55 38 99999-1234"],
  ["número 38999991234", "38999991234"],
  ["Telefone: 3221-1234", "3221-1234"],
];

for (const [texto, dado] of sensiveis) {
  test(`mascara: ${texto}`, () => {
    const r = anonimizarTexto(texto);
    assert.ok(!r.textoAnonimizado.includes(dado), r.textoAnonimizado);
    assert.equal(restaurarDadosNoJson({ a: [r.textoAnonimizado] }, r.mapa).a[0], texto);
  });
}

const manter = [
  "CNPJ 12.345.678/0001-90",
  "CNPJ 12345678000190",
  "CPF 000.000.000-00",
  "multa de R$ 1.500,00 até 31/12/2026",
  "Lei nº 13.709/2018 e Lei nº 8.078/1990",
  "protocolo 12345678901",
  "SAC 0800 123 4567",
];

for (const texto of manter) {
  test(`não mexe: ${texto}`, () => {
    assert.equal(anonimizarTexto(texto).textoAnonimizado, texto);
  });
}
