import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { clearToken } from "../api/client";
import { getSession } from "../utils/auth";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const session = getSession();
  const [buka, setBuka] = useState(false);

  // Tutup menu seluler setiap kali pindah halaman.
  useEffect(() => {
    setBuka(false);
  }, [location.pathname]);

  // Tutup menu dengan tombol Esc.
  useEffect(() => {
    if (!buka) return undefined;
    const handleEsc = (e) => {
      if (e.key === "Escape") setBuka(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [buka]);

  const handleKeluar = () => {
    clearToken();
    setBuka(false);
    navigate("/katalog");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/katalog" className="navbar-brand">
          <img className="navbar-logo" src="/logo.png" alt="" />
          Lost &amp; Found
        </Link>

        <nav
          id="menu-utama"
          className={`navbar-menu ${buka ? "terbuka" : ""}`}
          aria-label="Menu utama"
        >
          {session?.role === "satpam" && (
            <>
              <NavLink to="/satpam" end>
                Verifikasi
              </NavLink>
              <NavLink to="/satpam/klaim">Klaim</NavLink>
              <NavLink to="/satpam/riwayat">Riwayat</NavLink>
            </>
          )}
          <NavLink to="/katalog">Temuan</NavLink>
          <NavLink to="/hilang">Hilang</NavLink>
          {session && <NavLink to="/lapor">Lapor</NavLink>}
          {session && <NavLink to="/laporan-saya">Laporan Saya</NavLink>}
          {session?.role === "civitas" && (
            <NavLink to="/klaim-saya">Klaim Saya</NavLink>
          )}
        </nav>

        {session ? (
          <button
            type="button"
            className="navbar-keluar"
            onClick={handleKeluar}
          >
            Keluar
          </button>
        ) : (
          <Link
            className="navbar-keluar navbar-masuk"
            to="/login"
            state={{ from: location }}
          >
            Masuk
          </Link>
        )}

        <button
          type="button"
          className={`navbar-burger ${buka ? "terbuka" : ""}`}
          aria-label={buka ? "Tutup menu" : "Buka menu"}
          aria-expanded={buka}
          aria-controls="menu-utama"
          onClick={() => setBuka((b) => !b)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {buka && (
        <button
          type="button"
          className="navbar-lapis"
          aria-label="Tutup menu"
          onClick={() => setBuka(false)}
        />
      )}
    </header>
  );
}

export default Navbar;
