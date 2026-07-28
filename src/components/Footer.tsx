import { Code2, ExternalLink, Heart } from "lucide-react";
import "./Footer.css";

export function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="footer-line" />
      <div className="container footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <span className="footer-logo">The Thank-You Wall</span>
            <p className="footer-tagline">
              A decentralized appreciation wall on Ethereum.
            </p>
          </div>

          <nav className="footer-nav" aria-label="Footer links">
            <div className="footer-nav-group">
              <span className="footer-nav-title">Project</span>
              <a href="#hero" className="footer-link">About</a>
              <a href="#supporter-wall" className="footer-link">Supporters</a>
              <a href="#tip-section" className="footer-link">Send a Tip</a>
            </div>
            <div className="footer-nav-group">
              <span className="footer-nav-title">Links</span>
              <a href="https://github.com/Sanaya77" target="_blank" rel="noopener noreferrer" className="footer-link">
                <Code2 size={12} /> GitHub
              </a>
              <a href="https://sepolia.etherscan.io" target="_blank" rel="noopener noreferrer" className="footer-link">
                <ExternalLink size={12} /> Etherscan
              </a>
              <a href="https://ethereum.org" target="_blank" rel="noopener noreferrer" className="footer-link">
                Ethereum
              </a>
            </div>
          </nav>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">
            © {new Date().getFullYear()} The Thank-You Wall
          </p>
          <p className="footer-built">
            Built with <Heart size={11} className="footer-heart" /> on Ethereum
            <span className="badge badge-slate" style={{ marginLeft: 8, fontSize: 10 }}>Sepolia</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
