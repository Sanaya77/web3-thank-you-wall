import { Code2, ExternalLink } from "lucide-react";

import "./Footer.css";

export function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="footer-line" />
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="footer-logo">The Thank-You Wall</span>
          <span className="badge badge-slate footer-net">Sepolia</span>
        </div>

        <nav className="footer-links" aria-label="Footer links">
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="footer-link">
            <Code2 size={13} /> GitHub
          </a>

          <span className="footer-sep" aria-hidden="true" />
          <a href="https://sepolia.etherscan.io" target="_blank" rel="noopener noreferrer" className="footer-link">
            <ExternalLink size={13} /> Etherscan
          </a>
          <span className="footer-sep" aria-hidden="true" />
          <a href="https://ethereum.org" target="_blank" rel="noopener noreferrer" className="footer-link">
            Powered by Ethereum
          </a>
          <span className="footer-sep" aria-hidden="true" />
          <span className="footer-link footer-link-static">
            Built with Solidity
          </span>
        </nav>

        <p className="footer-copy">© {new Date().getFullYear()} The Thank-You Wall. No backend. No middlemen.</p>
      </div>
    </footer>
  );
}
