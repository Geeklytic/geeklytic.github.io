import { ArrowUpRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="container footer">
      <a className="footer-brand" href="#home">
        Geeklytic<span>.</span>
        <small>Solutions that make a difference.</small>
      </a>
      <span>© {new Date().getFullYear()} Geeklytic Solutions</span>
      <a href="#home" className="text-link">
        Back to top <ArrowUpRight size={15} />
      </a>
    </footer>
  );
}
