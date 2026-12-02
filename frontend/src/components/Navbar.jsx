import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { clearToken } from "../api/client";
import { getSession } from "../utils/auth";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const session = getSession();

  const handleKeluar = () => {
    clearToken();
    navigate("/katalog");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <span className="navbar-brand">
          <img className="navbar-logo" src="/logo.png" alt="" />
          Lost &amp; Found
        </span>
        <nav className="navbar-menu">
          {session?.role === "satpam" && (
            <>
              <NavLink to="/satpam" end>
                Verifikasi
              </NavLink>
              <NavLink to="/satpam/klaim">Klaim</NavLink>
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
          <span className="navbar-akun">
            <Link
              className="navbar-keluar"
              to="/login"
              state={{ from: location }}
            >
              Masuk
            </Link>
            <Link className="navbar-keluar navbar-daftar" to="/registrasi">
              Daftar
            </Link>
          </span>
        )}
      </div>
    </header>
  );
}

export default Navbar;
