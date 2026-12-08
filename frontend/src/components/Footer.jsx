import { useState } from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  const [buka, setBuka] = useState(false);

  return (
    <footer className={`footer ${buka ? "terbuka" : ""}`}>
      <div className="footer-lebar">
        <button
          type="button"
          className="footer-bar"
          aria-expanded={buka}
          aria-controls="footer-detail"
          onClick={() => setBuka((b) => !b)}
        >
          <span>© 2026 Lost &amp; Found · Kelompok 6 RPL 3D</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 15l6-6 6 6" />
          </svg>
        </button>

        <div className="footer-detail" id="footer-detail">
          <div className="footer-inner">
            <div className="footer-brand">
              <img className="footer-logo" src="/logo.png" alt="" />
              <div>
                <strong>Lost &amp; Found</strong>
                <span>UIN Syarif Hidayatullah Jakarta</span>
              </div>
            </div>
            <nav className="footer-link" aria-label="Pintasan">
              <Link to="/katalog">Barang Temuan</Link>
              <Link to="/hilang">Barang Hilang</Link>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
