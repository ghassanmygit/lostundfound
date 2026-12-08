import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { apiRequest, clearToken } from "../api/client";
import Alert from "../components/Alert";
import TombolBagikan from "../components/TombolBagikan";
import { formatTanggal, urlFoto } from "../utils/format";
import "./Katalog.css";
import FormKlaim from "../components/FormKlaim";
import { getSession } from "../utils/auth";
import useJudul from "../utils/useJudul";
import FotoBarang from "../components/FotoBarang";
import "./KlaimSaya.css";

const teks = {
  temuan: {
    api: "/katalog",
    kembali: "/katalog",
    lokasi: "Lokasi penitipan",
    tanggal: "Tanggal ditemukan",
  },
  hilang: {
    api: "/katalog/hilang",
    kembali: "/hilang",
    lokasi: "Lokasi terakhir terlihat",
    tanggal: "Tanggal hilang",
  },
};

function DetailBarang({ jenis = "temuan" }) {
  const t = teks[jenis];
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [barang, setBarang] = useState(null);
  useJudul(
    barang
      ? barang.namaBarang
      : `Detail Barang ${jenis === "hilang" ? "Hilang" : "Temuan"}`,
  );
  const [error, setError] = useState({ message: "", details: [] });

  useEffect(() => {
    let batal = false;
    setBarang(null);
    setError({ message: "", details: [] });
    apiRequest(`${t.api}/${id}`)
      .then((res) => {
        if (!batal) setBarang(res.data);
      })
      .catch((err) => {
        if (!batal) setError({ message: err.message, details: err.details });
      });
    return () => {
      batal = true;
    };
  }, [t.api, id]);

  const foto = barang && urlFoto(barang.fotoBarang);

  const session = getSession();
  const bisaKlaim = jenis === "temuan" && session?.role === "civitas";

  const keKlaimSaya = (pesan) => navigate("/klaim-saya", { state: { pesan } });
  const sessionHabis = () => {
    clearToken();
    navigate("/login");
  };

  return (
    <section>
      <Link to={t.kembali} className="kembali">
        &larr; Kembali ke daftar
      </Link>

      <Alert message={error.message} details={error.details} />
      {!barang && !error.message && <p className="kosong">Memuat...</p>}

      {barang && (
        <article className="detail">
          <div className="detail-foto">
            <FotoBarang key={foto} src={foto} alt={barang.namaBarang} />
          </div>
          <div className="detail-isi">
            <span className="badge badge-biru">{barang.kategori}</span>
            <h1>{barang.namaBarang}</h1>
            <p className="deskripsi">{barang.deskripsi}</p>
            <dl>
              <div className="info">
                <dt>{t.lokasi}</dt>
                <dd>{barang.lokasiPenitipan ?? barang.lokasiTerakhir}</dd>
              </div>
              <div className="info">
                <dt>{t.tanggal}</dt>
                <dd>{formatTanggal(barang.tanggal)}</dd>
              </div>
            </dl>
            <TombolBagikan />
            {bisaKlaim && (
              <FormKlaim
                idLaporan={barang.idLaporan}
                onBerhasil={keKlaimSaya}
                onSessionHabis={sessionHabis}
              />
            )}
            {jenis === "temuan" && !session && (
              <p className="catatan">
                Merasa ini barang Anda?{" "}
                <Link to="/login" state={{ from: location }}>
                  Masuk
                </Link>{" "}
                untuk mengajukan klaim.
              </p>
            )}
            {jenis === "hilang" && (
              <p className="catatan">
                Merasa menemukan barang ini? Serahkan ke pos satpam atau buat
                laporan temuan lewat menu Lapor.
              </p>
            )}
          </div>
        </article>
      )}
    </section>
  );
}

export default DetailBarang;
