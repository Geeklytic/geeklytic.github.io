import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { navLinks } from "../content.js";
import { asset } from "../asset.js";

export default function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className="header">
      <div className="container header-inner">
        <a href="#home" className="brand" aria-label="Geeklytic Solutions home">
          <span className="logo-crop">
            <img src={asset("/favicon.png")} width="44" height="44" alt="" />
          </span>
          <span>
            <strong>
              Geeklytic<span className="brand-dot">.</span>
            </strong>
            <small>SOLUTIONS</small>
          </span>
        </a>
        <nav aria-label="Main navigation" className="desktop-nav">
          {navLinks.map((link) => (
            <a key={link.id} href={`#${link.id}`}>
              {link.label}
            </a>
          ))}
        </nav>
        <a href="#contact" className="button button-small header-cta">
          Let’s talk <ArrowUpRight size={16} />
        </a>
        <button
          type="button"
          className="menu-button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {[...navLinks, { id: "contact", label: "Let’s talk" }].map((link) => (
            <a key={link.id} href={`#${link.id}`} onClick={() => setOpen(false)}>
              {link.label}
              <ArrowUpRight size={16} />
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
