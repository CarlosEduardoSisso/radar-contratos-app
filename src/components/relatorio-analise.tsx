"use client";

import { useState } from "react";
import { ResultadoAnalise } from "@/types/analise";
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Scale,
  Copy,
  Check,
  FileText,
  ChevronDown,
  ChevronUp,
  Info,
} from "lucide-react";

export function RelatorioAnalise({ dados }: { dados: ResultadoAnalise }) {
  const [mostrarTodosRiscos, setMostrarTodosRiscos] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const riscosAltos = dados.pontos_atencao_ressalvas.filter(
    (r) => r.gravidade === "ALTA"
  );
  const outrosRiscos = dados.pontos_atencao_ressalvas.filter(
    (r) => r.gravidade !== "ALTA"
  );
  const riscosVisiveis = mostrarTodosRiscos
    ? dados.pontos_atencao_ressalvas
    : riscosAltos.length > 0
      ? riscosAltos
      : dados.pontos_atencao_ressalvas;

  const copiarPerguntas = () => {
    const texto = dados.perguntas_para_vendedor
      .map((p, i) => `${i + 1}. ${p}`)
      .join("\n\n");
    navigator.clipboard.writeText(texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  };

  const estiloSelo = {
    VERDE: {
      cor: "bg-emerald-50 border-emerald-200 text-emerald-900",
      badge: "bg-emerald-600 text-white",
      titulo: "Texto Personalizado e Coerente",
      icone: <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />,
    },
    AMARELO: {
      cor: "bg-amber-50 border-amber-200 text-amber-900",
      badge: "bg-amber-500 text-white",
      titulo: "Alerta: Modelo Genérico de Internet",
      icone: <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />,
    },
    VERMELHO: {
      cor: "bg-red-50 border-red-200 text-red-900",
      badge: "bg-red-600 text-white",
      titulo: "Perigo: Copia e Cola / Gerado por IA sem Revisão",
      icone: <XCircle className="h-5 w-5 text-red-600 shrink-0" />,
    },
  }[dados.auditoria_qualidade_ia.nivel_alerta];

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      {/* 1. Raio-X do Documento */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider">
          <FileText className="h-4 w-4 text-blue-600" />
          <span>1. Raio-X do Documento</span>
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          {dados.resumo_executivo.tipo_documento}
        </h2>
        <p className="text-sm text-slate-600">
          <strong className="text-slate-800">Quem oferece:</strong>{" "}
          {dados.resumo_executivo.fornecedor_identificado}
        </p>
        <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-700 leading-relaxed border border-slate-100">
          <strong className="block text-slate-900 mb-1">
            O que você está contratando na prática:
          </strong>
          {dados.resumo_executivo.o_que_esta_sendo_entregue}
        </div>
      </section>

      {/* 2. Selo de Qualidade e Origem */}
      <section className={`rounded-2xl border p-6 shadow-sm space-y-3 ${estiloSelo.cor}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {estiloSelo.icone}
            <h3 className="font-bold text-base">{estiloSelo.titulo}</h3>
          </div>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${estiloSelo.badge}`}>
            {dados.auditoria_qualidade_ia.classificacao}
          </span>
        </div>
        <p className="text-sm leading-relaxed">
          {dados.auditoria_qualidade_ia.resumo_auditoria}
        </p>
        {dados.auditoria_qualidade_ia.evidencias_encontradas.length > 0 && (
          <div className="pt-2 space-y-2">
            {dados.auditoria_qualidade_ia.evidencias_encontradas.map((ev, idx) => (
              <div
                key={idx}
                className="bg-white/80 rounded-lg p-3 text-xs border border-black/5"
              >
                <span className="font-semibold block text-slate-900">
                  Detalhe encontrado: {ev.trecho_ou_detalhe}
                </span>
                <span className="text-slate-600">{ev.explicacao}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Prazos Críticos */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-slate-800 font-bold text-lg">
          <Clock className="h-5 w-5 text-blue-600" />
          <h3>3. Prazos e Datas Críticas</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {dados.prazos_criticos.map((prazo, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 space-y-1.5"
            >
              <span className="text-xs font-bold text-blue-700 uppercase">
                {prazo.titulo}
              </span>
              <p className="text-sm font-semibold text-slate-900">
                {prazo.prazo_encontrado}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {prazo.impacto_pratico}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Pontos de Atenção e Ressalvas */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-lg">
            <ShieldAlert className="h-5 w-5 text-amber-600" />
            <h3>4. Pontos de Atenção e Ressalvas</h3>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {dados.pontos_atencao_ressalvas.length} pontos
          </span>
        </div>

        <div className="space-y-3">
          {riscosVisiveis.map((item, idx) => {
            const corGravidade =
              item.gravidade === "ALTA"
                ? "bg-red-100 text-red-800 border-red-200"
                : item.gravidade === "MEDIA"
                  ? "bg-amber-100 text-amber-800 border-amber-200"
                  : "bg-slate-100 text-slate-700 border-slate-200";

            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-bold text-sm text-slate-900">{item.titulo}</h4>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded border ${corGravidade}`}
                  >
                    ATENÇÃO {item.gravidade}
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.explicacao_simples}
                </p>
                <p className="text-[11px] text-slate-400">
                  Referência: {item.trecho_referencia}
                </p>
              </div>
            );
          })}
        </div>

        {outrosRiscos.length > 0 && riscosAltos.length > 0 && (
          <button
            onClick={() => setMostrarTodosRiscos(!mostrarTodosRiscos)}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            {mostrarTodosRiscos ? (
              <>
                <ChevronUp className="h-4 w-4" /> Mostrar apenas riscos de atenção ALTA
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" /> Ver mais {outrosRiscos.length}{" "}
                pontos de atenção (Média e Baixa)
              </>
            )}
          </button>
        )}
      </section>

      {/* 5. Inconsistências e Leis Brasileiras */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-slate-800 font-bold text-lg">
          <Scale className="h-5 w-5 text-indigo-600" />
          <h3>5. Inconsistências e Leis Brasileiras</h3>
        </div>
        <div className="space-y-3">
          {dados.inconsistencias_e_leis.map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-indigo-50/50 border border-indigo-100 p-4 space-y-1"
            >
              <span className="text-xs font-bold text-indigo-800 block">
                {item.base_legal}
              </span>
              <p className="text-sm text-slate-700 leading-relaxed">
                {item.descricao}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Perguntas Prontas para o Vendedor */}
      <section className="bg-slate-900 text-white rounded-2xl p-6 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-lg">
              6. Perguntas para Fazer Antes de Decidir
            </h3>
            <p className="text-xs text-slate-300">
              Copie e envie no WhatsApp ou suporte da empresa antes de fechar.
            </p>
          </div>
          <button
            onClick={copiarPerguntas}
            className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
          >
            {copiado ? (
              <>
                <Check className="h-4 w-4" /> Copiado!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" /> Copiar perguntas
              </>
            )}
          </button>
        </div>

        <ul className="space-y-2.5 text-sm text-slate-100">
          {dados.perguntas_para_vendedor.map((pergunta, idx) => (
            <li
              key={idx}
              className="bg-slate-800/80 border border-slate-700 rounded-xl p-3.5 flex gap-3 items-start"
            >
              <span className="bg-blue-600/30 text-blue-300 font-bold text-xs px-2 py-0.5 rounded shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span>{pergunta}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Aviso Legal Fixo Obrigatório */}
      <footer className="rounded-xl bg-slate-100 border border-slate-200 p-4 flex items-start gap-3 text-xs text-slate-600">
        <Info className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
        <p>{dados.aviso_legal_fixo}</p>
      </footer>
    </div>
  );
}