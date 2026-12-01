"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const links = [
  { href: "/#mission", label: "Mission" },
  { href: "/#fondatrice", label: "Fondatrice" },
  { href: "/#actions", label: "Actions" },
  { href: "/actualites", label: "Actualités" },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      toggleRef.current?.focus();
    };
  }, [open]);

  return (
    <>
      <header className="header" data-scrolled={scrolled}>
        <Link href="/" className="brand" aria-label="Faso Keni — accueil">
          <span className="brand-mark"><img src="/images/logo-mark.png" alt="" width={30} height={30} /></span>
          <span className="brand-name">Faso Keni</span>
        </Link>
        <nav className="nav" aria-label="Navigation principale">
          {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          <Link href="/engagez-vous" className="btn btn-sm">Devenir bénévole</Link>
        </nav>
        <button ref={toggleRef} className="menu-toggle" aria-expanded={open} aria-controls="menu-mobile" onClick={() => setOpen(true)}>
          <span className="sr-only">Ouvrir le menu</span><i /><i />
        </button>
      </header>
      <div id="menu-mobile" className="sheet" data-open={open} role="dialog" aria-modal="true" aria-label="Menu" inert={!open}>
        <button ref={closeRef} className="sheet-close" onClick={() => setOpen(false)} aria-label="Fermer le menu">×</button>
        {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</Link>)}
        <Link href="/engagez-vous" className="btn btn-accent" onClick={() => setOpen(false)}>Devenir bénévole</Link>
      </div>
    </>
  );
}
