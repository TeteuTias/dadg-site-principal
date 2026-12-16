"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Instagram, Mail, MapPin, MessageSquareText } from "lucide-react";

// Rodapé v2: mesmo conteúdo do anterior, logo maior, fundo com brilho suave e,
// no celular, Navegação / Coordenadorias / Contato viram sanfona (abre e fecha).
const NAVEGACAO = [
  { href: "/", label: "Início" },
  { href: "/coordenadorias", label: "Coordenadorias" },
  { href: "/eventos", label: "Eventos" },
  { href: "/certificados", label: "Certificados" },
  { href: "/sobre", label: "Sobre o DADG" },
  { href: "/ouvidoria", label: "Ouvidoria" },
];
const COORDENADORIAS = [
  { href: "/coordenadorias/caep", label: "CAEP" },
  { href: "/coordenadorias/caes", label: "CAES" },
  { href: "/coordenadorias/clam", label: "CLAM" },
  { href: "/coordenadorias/cac", label: "CAC" },
  { href: "/coordenadorias/clev", label: "CLEV" },
];

function Coluna({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <details className="rodape-v2-coluna group border-t border-white/10 md:border-0">
      <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-xs font-semibold uppercase tracking-[0.14em] text-white/80 md:pointer-events-none md:mb-5 md:cursor-default md:py-0 md:text-[11px] md:text-white/50 [&::-webkit-details-marker]:hidden">
        {titulo}
        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180 md:hidden" aria-hidden="true" />
      </summary>
      <div className="pb-6 md:pb-0">{children}</div>
    </details>
  );
}

export default function Footer() {
  // No computador as colunas ficam sempre abertas; no celular começam fechadas (sanfona).
  useEffect(() => {
    if (window.matchMedia("(min-width: 768px)").matches) {
      document.querySelectorAll<HTMLDetailsElement>("details.rodape-v2-coluna").forEach((d) => (d.open = true));
    }
  }, []);

  return (
    <footer className="relative z-10 mt-auto w-full bg-[radial-gradient(60%_90%_at_10%_100%,rgba(79,143,214,0.16),transparent_60%),linear-gradient(180deg,#001f45,#041a31)] text-[15px] text-white">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-0 px-5 pb-6 pt-12 md:grid-cols-2 md:gap-12 md:px-6 md:pb-14 md:pt-[72px] lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div className="flex flex-col items-center pb-8 text-center md:items-start md:pb-0 md:text-left">
          <Image src="/dadg_sem_fundo.png" alt="Logo DADG" width={112} height={112} className="-mb-4 -mt-5 h-auto w-[104px] object-contain md:-ml-6 md:w-[112px]" />
          <h2 className="mt-5 text-xl font-semibold leading-tight tracking-tight">
            Diretório Acadêmico<br />Diogo Guimarães
          </h2>
          <p className="mt-2.5 max-w-[34ch] text-sm text-white/60">
            Representação oficial dos estudantes de Medicina da IMEPAC Araguari, com compromisso com a excelência e o bem-estar discente.
          </p>
          <address className="mt-5 flex items-start gap-2 text-sm not-italic text-white/70">
            <MapPin className="mt-0.5 h-[18px] w-[18px] flex-none" aria-hidden="true" />
            <span>Av. Minas Gerais, 1889, Araguari, MG</span>
          </address>
        </div>

        <Coluna titulo="Navegação">
          <nav aria-label="Links de navegação" className="grid gap-3">
            {NAVEGACAO.map(({ href, label }) => (
              <Link key={href} href={href} className="w-fit text-white/80 transition-colors hover:text-white">{label}</Link>
            ))}
          </nav>
        </Coluna>

        <Coluna titulo="Coordenadorias">
          <nav aria-label="Links das coordenadorias" className="grid gap-3">
            {COORDENADORIAS.map(({ href, label }) => (
              <Link key={href} href={href} className="w-fit text-white/80 transition-colors hover:text-white">{label}</Link>
            ))}
          </nav>
        </Coluna>

        <Coluna titulo="Contato e redes">
          <div className="mb-5 flex gap-2.5">
            <a href="https://instagram.com/dadg.imepac" target="_blank" rel="noreferrer" aria-label="Instagram do DADG"
              className="grid h-11 w-11 place-items-center rounded-[14px] border border-white/15 bg-white/[0.06] transition-colors hover:bg-white/10">
              <Instagram className="h-5 w-5" />
            </a>
            <a href="mailto:contato@dadg.com.br" aria-label="E-mail do DADG"
              className="grid h-11 w-11 place-items-center rounded-[14px] border border-white/15 bg-white/[0.06] transition-colors hover:bg-white/10">
              <Mail className="h-5 w-5" />
            </a>
          </div>
          <p className="mb-3.5 text-sm text-white/60">Dúvidas, sugestões ou demandas?</p>
          <Link href="/ouvidoria"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/30 px-[18px] text-[13px] font-semibold text-white transition-colors hover:border-white/50 hover:bg-white/10">
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
            Fale com a Ouvidoria
          </Link>
        </Coluna>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 pb-28 pt-5 text-center text-[13px] text-white/50 md:flex-row md:px-6 md:pb-5 md:text-left">
          <span>© {new Date().getFullYear()} DADG, Diretório Acadêmico Diogo Guimarães · IMEPAC Araguari. Todos os direitos reservados.</span>
          <nav className="flex gap-5" aria-label="Documentos">
            <Link href="/privacidade" className="hover:text-white">Privacidade</Link>
            <Link href="/termos" className="hover:text-white">Termos de uso</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
