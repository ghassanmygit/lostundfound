import Footer from "./Footer";
import "./AuthLayout.css";

function AuthLayout({ title, subtitle, buka, onToggle, ringkas, children }) {
  return (
    <div className={`auth ${ringkas ? "auth--ringkas" : ""}`}>
      <div className="auth-body">
        <aside className="auth-brand">
          <img
            className="auth-logo"
            src="/logo.png"
            alt="Logo Lost &amp; Found"
          />
          <h2>Lost &amp; Found</h2>
          <p className="auth-univ">UIN Syarif Hidayatullah Jakarta</p>
          <ul>
            <li>Laporkan barang temuan ke satpam</li>
            <li>Cari barang yang hilang di katalog</li>
            <li>Untuk seluruh civitas akademika: mahasiswa, dosen, dan staf</li>
          </ul>
        </aside>

        <main className="auth-panel">
          <div className="auth-form">
            <div className="auth-head">
              <h1>{title}</h1>
              <p className="sub">{subtitle}</p>
              {onToggle && (
                <button
                  type="button"
                  className={`auth-toggle ${buka ? "buka" : ""}`}
                  aria-expanded={buka}
                  aria-label={buka ? "Tutup form" : "Buka form"}
                  onClick={onToggle}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
              )}
            </div>
            {children}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}

export default AuthLayout;
