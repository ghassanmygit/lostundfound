import { Link } from "react-router-dom";
import { formatTanggal, urlFoto } from "../utils/format";
import FotoBarang from "./FotoBarang";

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
        <span className="badge">{barang.kategori}</span>
      </div>
      <div className="kartu-isi">
        <h3>{barang.namaBarang}</h3>
        <p>{hilang ? barang.lokasiTerakhir : barang.lokasiPenitipan}</p>
        <small>{formatTanggal(barang.tanggal)}</small>
      </div>
    </Link>
  );
}

export default KartuBarang;
