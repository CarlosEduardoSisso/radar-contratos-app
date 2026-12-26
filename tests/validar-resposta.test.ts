import assert from "node:assert/strict";
import { test } from "node:test";
import { MOCK_ANALISE_POUP as exemplo } from "../src/data/mock-poup";
import { validarResposta } from "../src/lib/validar-resposta";
import { AVISO_LEGAL } from "../src/types/analise";

const validar = (dados: unknown) => validarResposta(JSON.stringify(dados));

test("aceita um relatório completo e impõe o nosso aviso legal", () => {
  const r = validar({ ...exemplo, aviso_legal_fixo: "Pode assinar." });
  assert.equal(r.situacao, "ok");
  assert.equal(r.situacao === "ok" && r.resultado.aviso_legal_fixo, AVISO_LEGAL);
});

test("recusa relatório sem um bloco", () => {
  const { prazos_criticos, ...incompleto } = exemplo;
  assert.equal(validar(incompleto).situacao, "invalida");
});

test("recusa valor fora da lista", () => {
  const ponto = { ...exemplo.pontos_atencao_ressalvas[0], gravidade: "ENORME" };
  assert.equal(validar({ ...exemplo, pontos_atencao_ressalvas: [ponto] }).situacao, "invalida");
});

test("recusa texto que não é JSON", () => {
  assert.equal(validarResposta("Claro! Segue a análise:").situacao, "invalida");
});

test("reconhece documento ilegível", () => {
  const r = validar({ legibilidade: { documento_legivel: false, motivo_ilegibilidade: "Cortado" } });
  assert.equal(r.situacao, "ilegivel");
});
