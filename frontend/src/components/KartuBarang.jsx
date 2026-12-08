import { Link } from "react-router-dom";
import { formatTanggal, urlFoto } from "../utils/format";
import FotoBarang from "./FotoBarang";

const ikonCek = (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

const ikonCari = (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4 4" />
  </svg>
);

function KartuBarang({ barang, jenis = "temuan" }) {
  const foto = urlFoto(barang.fotoBarang);
  const hilang = jenis === "hilang";

  return (
    <Link
      to={`${hilang ? "/hilang" : "/katalog"}/${barang.idLaporan}`}
      className="kartu"
    >
      <div className="kartu-foto">
        <FotoBarang key={foto} src={foto} alt={barang.namaBarang} lazy />
      </div>
      <span className="badge">{barang.kategori}</span>
      <span
        className="kartu-status"
        title={hilang ? "Sedang dicari" : "Tersedia"}
      >
        {hilang ? ikonCari : ikonCek}
      </span>
      <div className="kartu-isi">
        <small>{formatTanggal(barang.tanggal)}</small>
        <h3>{barang.namaBarang}</h3>
        <p>{hilang ? barang.lokasiTerakhir : barang.lokasiPenitipan}</p>
      </div>
    </Link>
  );
}

export default KartuBarang;