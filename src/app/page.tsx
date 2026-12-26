"use client";

import { useState, useRef } from "react";
import { RelatorioAnalise } from "@/components/relatorio-analise";
import { MOCK_ANALISE_POUP } from "@/data/mock-poup";
import { ResultadoAnalise } from "@/types/analise";
import {
  ShieldCheck,
  FileText,
  Camera,
  Link2,
  Sparkles,
  AlertCircle,
  ArrowLeft,
  Upload,
  Loader2,
  Eye,
} from "lucide-react";

const ETAPAS_CARREGAMENTO = [
  "Lendo e sanitizando o conteúdo do documento...",
  "Mascarando dados pessoais sensíveis (LGPD)...",
  "Verificando sinais de texto genérico ou gerado por IA...",
  "Cruzando cláusulas com CDC, Código Civil e Marco Civil...",
];

export default function Home() {
  const [abaAtiva, setAbaAtiva] = useState<"texto" | "link" | "imagem">("texto");
  const [textoContrato, setTextoContrato] = useState("");
  const [urlTermo, setUrlTermo] = useState("");
  const [imagemBase64, setImagemBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [carregando, setCarregando] = useState(false);
  const [indiceEtapa, setIndiceEtapa] = useState(0);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ResultadoAnalise | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSelecionarArquivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErro(null);
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;

    if (!arquivo.type.startsWith("image/")) {
      setErro("Por enquanto, envie imagens (JPG, PNG ou WebP).");
      return;
    }

    const tamanhoMB = arquivo.size / (1024 * 1024);
    if (tamanhoMB > 3) {
      setErro("A imagem ultrapassa o limite de 3 MB. Tente uma foto mais leve.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setPreviewUrl(dataUrl);
      const base64Limpo = dataUrl.split(",")[1];
      setImagemBase64(base64Limpo);
      setMimeType(arquivo.type);
    };
    reader.readAsDataURL(arquivo);
  };

  const analisarDocumento = async () => {
    setErro(null);

    if (abaAtiva === "texto" && textoContrato.trim().length < 30) {
      setErro("Cole um texto maior para que o radar consiga analisar as cláusulas.");
      return;
    }

    if (abaAtiva === "link" && !urlTermo.trim().startsWith("http")) {
      setErro("Cole um link completo começando com https:// ou http://");
      return;
    }

    if (abaAtiva === "imagem" && !imagemBase64) {
      setErro("Selecione ou tire uma foto do documento antes de analisar.");
      return;
    }

    setCarregando(true);
    setIndiceEtapa(0);

    const intervalo = setInterval(() => {
      setIndiceEtapa((prev) => (prev + 1) % ETAPAS_CARREGAMENTO.length);
    }, 2200);

    try {
      let payload: Record<string, string | null> = {};
      if (abaAtiva === "texto") payload = { texto: textoContrato };
      if (abaAtiva === "link") payload = { url: urlTermo.trim() };
      if (abaAtiva === "imagem") payload = { imagemBase64, mimeType };

      const response = await fetch("/api/analisar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Falha ao processar o documento.");
      }

      const analise = data as ResultadoAnalise;

      if (!analise.legibilidade?.documento_legivel) {
        setErro(
          analise.legibilidade?.motivo_ilegibilidade ||
            "Não foi possível ler o documento com clareza. Tente enviar uma foto mais nítida ou colar o texto."
        );
        return;
      }

      setResultado(analise);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Erro inesperado ao conectar com o servidor.";
      setErro(msg);
    } finally {
      clearInterval(intervalo);
      setCarregando(false);
    }
  };

  const resetarAnalise = () => {
    setResultado(null);
    setErro(null);
  };
  return (
    <main className="min-h-screen px-4 py-8">
      <header className="max-w-3xl mx-auto mb-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="bg-blue-600 text-white p-2 rounded-xl shadow-sm">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg leading-tight text-slate-900">
              Radar de Contratos
            </h1>
            <p className="text-xs text-slate-500">
              Proteção preventiva antes de assinar ou aceitar termos
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {resultado ? (
            <button
              onClick={resetarAnalise}
              className="text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Nova análise
            </button>
          ) : (
            <button
              onClick={() => setResultado(MOCK_ANALISE_POUP)}
              className="text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" /> Ver exemplo (Poup)
            </button>
          )}
        </div>
      </header>

      {resultado ? (
        <RelatorioAnalise dados={resultado} />
      ) : (
        <div className="max-w-3xl mx-auto space-y-6">
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                O que você vai assinar ou aceitar hoje?
              </h2>
              <p className="text-sm text-slate-600">
                Cole o texto, informe o link dos termos de uso ou envie uma foto.
                Traduzimos o juridiquês e apontamos riscos ocultos em segundos.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setAbaAtiva("texto");
                  setErro(null);
                }}
                className={`py-2.5 px-2 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  abaAtiva === "texto"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileText className="h-4 w-4 text-blue-600 shrink-0" />
                <span>Colar Texto</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAbaAtiva("link");
                  setErro(null);
                }}
                className={`py-2.5 px-2 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  abaAtiva === "link"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Link2 className="h-4 w-4 text-blue-600 shrink-0" />
                <span>Colar Link</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAbaAtiva("imagem");
                  setErro(null);
                }}
                className={`py-2.5 px-2 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  abaAtiva === "imagem"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Camera className="h-4 w-4 text-blue-600 shrink-0" />
                <span>Foto / Print</span>
              </button>
            </div>

            {abaAtiva === "texto" && (
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Texto do contrato, minuta ou termo
                </span>
                <textarea
                  rows={9}
                  value={textoContrato}
                  onChange={(e) => setTextoContrato(e.target.value)}
                  placeholder="Cole aqui as cláusulas do contrato, política de privacidade, regras de cancelamento do pacote ou mensagem enviada pela empresa..."
                  className="w-full rounded-xl border border-slate-300 p-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent leading-relaxed"
                  disabled={carregando}
                />
                <div className="flex justify-between text-xs text-slate-400">
                  <span>
                    Em textos e links, CPF, RG, e-mail e telefone são mascarados antes da análise. Fotos são enviadas sem essa máscara.
                  </span>
                  <span>{textoContrato.length} caracteres</span>
                </div>
              </div>
            )}

            {abaAtiva === "link" && (
              <div className="space-y-3">
                <span className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Link da página (Termos de Uso, Política de Privacidade ou Cookies)
                </span>
                <input
                  type="url"
                  value={urlTermo}
                  onChange={(e) => setUrlTermo(e.target.value)}
                  placeholder="https://exemplo.com.br"
                  className="w-full rounded-xl border border-slate-300 p-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  disabled={carregando}
                />
                <p className="text-xs text-slate-500 leading-relaxed">
                  Cole o endereço completo da página pública. Caso algum site bloqueie a leitura
                  automática, basta copiar o texto da página e usar a aba Colar Texto.
                </p>
              </div>
            )}

            {abaAtiva === "imagem" && (
              <div className="space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleSelecionarArquivo}
                  className="hidden"
                />

                {previewUrl ? (
                  <div className="space-y-3">
                    <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 max-h-80 flex items-center justify-center">
                      <img
                        src={previewUrl}
                        alt="Pré-visualização do contrato"
                        className="max-h-80 object-contain"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={carregando}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 underline cursor-pointer"
                    >
                      Trocar imagem
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl p-8 text-center space-y-3 cursor-pointer transition bg-slate-50/50 hover:bg-blue-50/30"
                  >
                    <div className="mx-auto w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                      <Upload className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-800">
                        Clique para tirar uma foto ou escolher um print
                      </p>
                      <p className="text-xs text-slate-500">
                        Formatos JPG, PNG ou WebP (máx. 3 MB). Certifique-se de que o texto esteja legível.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {erro && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-800">
                <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                <p>{erro}</p>
              </div>
            )}

            {carregando ? (
              <div className="rounded-xl bg-blue-50 border border-blue-200 p-5 space-y-3 text-center">
                <div className="flex items-center justify-center gap-2 text-blue-700 font-semibold text-sm">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Analisando documento...</span>
                </div>
                <p className="text-xs text-blue-600 font-medium">
                  {ETAPAS_CARREGAMENTO[indiceEtapa]}
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={analisarDocumento}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Sparkles className="h-5 w-5" />
                Analisar Riscos Agora
              </button>
            )}
          </section>

          <p className="text-center text-xs text-slate-400">
            Análise preventiva informativa com base na legislação brasileira. A decisão final é sempre sua.
          </p>
        </div>
      )}
    </main>
  );
}
