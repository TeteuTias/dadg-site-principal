"use client";
// Baixar vários certificados em um ZIP (botões "Baixar todos" / "Baixar selecionados" do painel de certificados).
// Cada PDF é feito exatamente como o botão "Baixar" do aluno em meuCertificado: o mesmo desenho (estagios-certificado)
// capturado com html2canvas; modelo escaneado ou só imagem vem do mesmo download do servidor que o aluno usa.
// Os ids vêm no fragmento (#ids=a,b,c&nome=...), que não vai ao servidor nem tem limite de tamanho de URL.

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ObjectId } from "bson";
import { CheckCircle2, Download, LoaderCircle, TriangleAlert } from "lucide-react";
import Kindred from "@/public/fonts/lib/libFontKindred";
import { ICertificateWithEventIdPopulate } from "@/app/lib/models/CertificateModel";
import { StandardFrontStage, VerseStage, pdfDosEstagios } from "../meuCertificado/estagios-certificado";

type Falha = { id: string; motivo: string };
const espera = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const limpo = (s: string) =>
  String(s || "")
    .replace(/[\\/:*?"<>|\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[.\s]+|[.\s]+$/g, "")
    .slice(0, 110);

async function buscar(url: string) {
  for (let t = 0; t < 5; t++) {
    const r = await fetch(url, { cache: "no-store" });
    if (r.status !== 429) return r;
    await espera(15000 * (t + 1)); // limite de acessos: espera e tenta de novo
  }
  throw new Error("muitos acessos seguidos");
}

export default function LoteCertificados() {
  const [ids, setIds] = useState<string[]>([]);
  const [nomeZip, setNomeZip] = useState("certificados.zip");
  const [feitos, setFeitos] = useState(0);
  const [falhas, setFalhas] = useState<Falha[]>([]);
  const [fase, setFase] = useState<"lendo" | "gerando" | "pronto" | "vazio">("lendo");
  const [atual, setAtual] = useState<{ data: ICertificateWithEventIdPopulate; id: string; t: string } | null>(null);
  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const carregou = useRef<{ faltam: number; ok: () => void; erro: () => void } | null>(null);
  const comecou = useRef(false);

  useEffect(() => {
    const h = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const lista = [...new Set((h.get("ids") || "").split(",").map((s) => s.trim()).filter((s) => /^[a-f0-9]{24}$/i.test(s)))];
    const n = limpo(h.get("nome") || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
    setNomeZip(`certificados${n ? "-" + n.slice(0, 60) : ""}.zip`);
    setIds(lista);
    setFase(lista.length ? "gerando" : "vazio");
  }, []);

  const assetPronto = useCallback(() => {
    const c = carregou.current;
    if (c && --c.faltam <= 0) c.ok();
  }, []);
  const assetErro = useCallback(() => carregou.current?.erro(), []);

  // Monta o certificado escondido na tela e espera as imagens e a fonte carregarem.
  const desenhar = (data: ICertificateWithEventIdPopulate, id: string) =>
    new Promise<void>((ok, erro) => {
      const timer = setTimeout(() => erro(new Error("a imagem do modelo não carregou")), 60000);
      carregou.current = {
        faltam: data.verse?.showVerse ? 2 : 1,
        ok: () => {
          clearTimeout(timer);
          ok();
        },
        erro: () => {
          clearTimeout(timer);
          erro(new Error("a imagem do modelo não carregou"));
        },
      };
      setAtual({ data, id, t: `${Date.now()}` });
    });

  useEffect(() => {
    if (fase !== "gerando" || comecou.current || !ids.length) return;
    comecou.current = true;
    void (async () => {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      const usados = new Set<string>();
      const erros: Falha[] = [];
      for (const id of ids) {
        try {
          const r = await buscar(`/api/get/myCertificateById/${id}`);
          if (!r.ok) throw new Error(r.status === 404 ? "certificado não encontrado ou não liberado" : `erro ${r.status}`);
          const { data } = (await r.json()) as { data: ICertificateWithEventIdPopulate };
          const escaneado = Boolean(data.certificatePath && ObjectId.isValid(String(data.certificatePath)));
          let pdf: Blob;
          if (escaneado || data.onlyImage) {
            const d = await buscar(`/api/get/downloadCertificate/${id}`);
            if (!d.ok) throw new Error(`download ${d.status}`);
            pdf = await d.blob();
          } else {
            await desenhar(data, id);
            await document.fonts.ready;
            await espera(150);
            const front = document.getElementById("loteFront");
            if (!front) throw new Error("não foi possível montar o certificado");
            pdf = await pdfDosEstagios(front, data.verse?.showVerse ? document.getElementById("loteVerse") : null);
          }
          const base = limpo(`${data.ownerName} - ${data.eventName || "Certificado"}`) || id;
          let nome = base;
          for (let n = 2; usados.has(nome.toLowerCase()); n++) nome = `${base} (${n})`;
          usados.add(nome.toLowerCase());
          zip.file(`${nome}.pdf`, pdf);
        } catch (e) {
          erros.push({ id, motivo: e instanceof Error ? e.message : "erro" });
          setFalhas([...erros]);
        }
        setFeitos((f) => f + 1);
        await espera(400);
      }
      setAtual(null);
      if (Object.keys(zip.files).length) {
        const blob = await zip.generateAsync({ type: "blob", compression: "STORE" });
        const url = URL.createObjectURL(blob);
        setZipUrl(url);
        const a = document.createElement("a");
        a.href = url;
        a.download = nomeZip;
        a.click();
      }
      setFase("pronto");
    })();
  }, [fase, ids, nomeZip]);

  const total = ids.length;
  const pct = total ? Math.round((feitos / total) * 100) : 0;
  const baixados = feitos - falhas.length;

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#ffffff_0%,#eff6ff_100%)] px-5 py-16 text-slate-900">
      <section className="w-full max-w-xl rounded-[28px] border border-slate-200 bg-white p-8 shadow-[0_30px_80px_rgba(4,26,49,0.10)]">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Certificados</p>
        <h1 className="mt-2 text-3xl font-medium text-slate-950" style={Kindred.style}>
          {fase === "pronto" ? "ZIP pronto" : fase === "vazio" ? "Nenhum certificado escolhido" : "Gerando o ZIP"}
        </h1>
        {fase === "vazio" ? (
          <p className="mt-3 text-sm text-slate-600">Abra esta página pelos botões “Baixar” do painel de certificados.</p>
        ) : (
          <>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {fase === "pronto"
                ? `${baixados} de ${total} certificado${total === 1 ? "" : "s"} no arquivo. Cada PDF é igual ao que o aluno baixa.`
                : `Montando ${Math.min(feitos + 1, total)} de ${total}. Deixe esta aba aberta até o download começar.`}
            </p>
            <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-[#02568A] transition-[width] duration-300" style={{ width: `${pct}%` }} />
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
              {fase === "pronto" ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <LoaderCircle className="h-4 w-4 animate-spin text-[#02568A]" />}
              {pct}%
            </div>
            {zipUrl ? (
              <a href={zipUrl} download={nomeZip} className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#02568A] px-6 text-sm font-semibold text-white hover:bg-[#014a77]">
                <Download className="h-4 w-4" /> Baixar de novo
              </a>
            ) : null}
            {falhas.length ? (
              <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <p className="flex items-center gap-2 font-semibold">
                  <TriangleAlert className="h-4 w-4" /> {falhas.length} não {falhas.length === 1 ? "entrou" : "entraram"} no ZIP
                </p>
                <ul className="mt-2 space-y-1 font-mono text-xs">
                  {falhas.slice(0, 20).map((f) => (
                    <li key={f.id}>
                      {f.id}: {f.motivo}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        )}
      </section>

      {atual ? (
        <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 -z-10 opacity-0">
          <StandardFrontStage key={`f-${atual.id}-${atual.t}`} stageId="loteFront" imageSrc={`/api/get/templateProxy/${atual.id}|front?t=${atual.t}`} alt="" data={atual.data} onAssetLoad={assetPronto} onAssetError={assetErro} />
          {atual.data.verse?.showVerse ? (
            <VerseStage key={`v-${atual.id}-${atual.t}`} stageId="loteVerse" imageSrc={`/api/get/templateProxy/${atual.id}|verse?t=${atual.t}`} alt="" data={atual.data} onAssetLoad={assetPronto} onAssetError={assetErro} />
          ) : null}
        </div>
      ) : null}
    </main>
  );
}
