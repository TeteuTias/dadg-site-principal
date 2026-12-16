"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// Barra de baixo do celular (v2): escura, flutuante, com os ícones do painel v2.
const ICONES: Record<string, ReactNode> = {
  inicio: (
    <>
      <rect x="4" y="4" width="7" height="9" rx="1.5" />
      <rect x="13" y="4" width="7" height="5" rx="1.5" />
      <rect x="13" y="11" width="7" height="9" rx="1.5" />
      <rect x="6.25" y="15.5" width="2.5" height="2.5" rx="0.6" fill="currentColor" stroke="none" />
    </>
  ),
  eventos: (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
      <path d="M4 10L20 10" />
      <path d="M8.5 3.5L8.5 7" />
      <path d="M15.5 3.5L15.5 7" />
      <rect x="14" y="13.75" width="2.5" height="2.5" rx="0.6" fill="currentColor" stroke="none" />
    </>
  ),
  certificados: (
    <>
      <path d="M13 17.5H5.5A1.5 1.5 0 0 1 4 16V5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5V11" />
      <path d="M7.5 8L16.5 8" />
      <path d="M7.5 11.5L12 11.5" />
      <circle cx="17" cy="15.5" r="3" />
      <path d="M15.5 18.2V21l1.5-1 1.5 1v-2.8" />
      <rect x="15.75" y="14.25" width="2.5" height="2.5" rx="0.6" fill="currentColor" stroke="none" />
    </>
  ),
  blog: (
    <>
      <path d="M14 3.75H6.5A1.5 1.5 0 0 0 5 5.25v13.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V8.75z" />
      <path d="M14 3.75v5h5" />
      <path d="M8.5 13L15.5 13" />
      <path d="M8.5 16.5L12.5 16.5" />
      <rect x="7.5" y="7.5" width="2.5" height="2.5" rx="0.6" fill="currentColor" stroke="none" />
    </>
  ),
  perfil: (
    <>
      <circle cx="12" cy="9" r="3.75" />
      <path d="M5 20c.8-3.6 3.6-5.75 7-5.75s6.2 2.15 7 5.75" />
      <rect x="10.75" y="7.75" width="2.5" height="2.5" rx="0.6" fill="currentColor" stroke="none" />
    </>
  ),
};

const navItems = [
  { href: "/", label: "Início", icone: "inicio" },
  { href: "/eventos", label: "Eventos", icone: "eventos" },
  { href: "/certificados", label: "Certificados", icone: "certificados" },
  { href: "/blog", label: "Blog", icone: "blog" },
  { href: "/perfil", label: "Perfil", icone: "perfil" },
];

export default function MobileBottomNav({ blogEnabled = true }: { blogEnabled?: boolean }) {
  const pathname = usePathname();
  const visibleNavItems = navItems.filter((item) => item.href !== "/blog" || blogEnabled);

  return (
    <nav
      aria-label="Navegação rápida"
      className="fixed inset-x-3 z-[1002] rounded-[22px] border border-white/10 bg-[rgba(0,31,69,0.9)] shadow-[0_12px_32px_rgba(0,20,45,0.35)] backdrop-blur-xl md:hidden"
      style={{ bottom: "calc(10px + env(safe-area-inset-bottom))" }}
    >
      <ul className="flex items-stretch justify-around p-1.5">
        {visibleNavItems.map(({ href, label, icone }) => {
          const isActive = href === "/" ? pathname === "/" : !!pathname?.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-label={label}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-[54px] w-full flex-col items-center justify-center gap-1 rounded-2xl transition-colors duration-200 ${
                  isActive ? "bg-white/[0.12] text-white" : "text-white/60 hover:text-white"
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {ICONES[icone]}
                </svg>
                <span className="text-[10px] font-medium tracking-wide">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
