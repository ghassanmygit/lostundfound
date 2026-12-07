import { Link } from "react-router-dom";

function Pengantar() {
  return (
    <aside className="pengantar">
      <div className="pengantar-teks">
        <h2>Kehilangan atau menemukan barang di kampus?</h2>
        <p>
          Cari barangmu di katalog, atau laporkan barang temuan ke satpam agar
          sampai ke pemiliknya.
        </p>
      </div>
      <div className="pengantar-aksi">
        <Link className="pengantar-utama" to="/lapor">
          Lapor Barang
        </Link>
        <Link className="pengantar-sekunder" to="/registrasi">
          Daftar Akun
        </Link>
      </div>
    </aside>
  );
}

export default Pengantar;
