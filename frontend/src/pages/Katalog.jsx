import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import Alert from "../components/Alert";
import KartuBarang from "../components/KartuBarang";
import useJudul from "../utils/useJudul";
import Pengantar from "../components/Pengantar";
import { getSession } from "../utils/auth";
import { kategoriList } from "../utils/format";
import "./Katalog.css";

const teks = {
  temuan: {
    api: "/katalog",
    judul: "Barang Temuan",
    sub: (n) => `${n} barang menunggu pemiliknya`,
  },
  hilang: {
    api: "/katalog/hilang",
    judul: "Barang Hilang",
    sub: (n) => `${n} barang sedang dicari pemiliknya`,
  },
};

function Katalog({ jenis = "temuan" }) {
  useJudul(jenis === "hilang" ? "Barang Hilang" : "Katalog Temuan");
  const t = teks[jenis];
  const [params, setParams] = useSearchParams();
  const cari = params.get("cari") ?? "";
  const kategori = params.get("kategori") ?? "";
  const halaman = Number(params.get("halaman")) || 1;

  const [kataKunci, setKataKunci] = useState(cari);
  const [hasil, setHasil] = useState({ data: [], meta: null });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let batal = false;
    const query = new URLSearchParams({ halaman, batas: 12 });
    if (cari) query.set("cari", cari);
    if (kategori) query.set("kategori", kategori);

    setLoading(true);
    setError("");
    apiRequest(`${t.api}?${query}`)
      .then((res) => {
        if (!batal) setHasil({ data: res.data, meta: res.meta });
      })
      .catch((err) => {
        if (!batal) setError(err.message);
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });

    return () => {
      batal = true;
    };
  }, [t.api, cari, kategori, halaman]);

  const ubahFilter = (perubahan) => {
    const next = new URLSearchParams(params);
    Object.entries({ halaman: "", ...perubahan }).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setParams(next);
  };

  const handleCari = (e) => {
    e.preventDefault();
    ubahFilter({ cari: kataKunci.trim() });
  };

  const { data, meta } = hasil;

  return (
    <section>
      {!getSession() && <Pengantar />}
      <h1 className="judul">{t.judul}</h1>
      <p className="judul-sub">{meta ? t.sub(meta.total) : "Memuat..."}</p>

      <form className="filter" onSubmit={handleCari}>
        <label className="cari">
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4 4" />
          </svg>
          <input
            type="search"
            placeholder="Cari nama atau ciri barang"
            maxLength={100}
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
          />
        </label>
        <select
          value={kategori}
          onChange={(e) => ubahFilter({ cari, kategori: e.target.value })}
          aria-label="Kategori"
        >
          <option value="">Semua kategori</option>
          {kategoriList.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <button type="submit" className="btn">
          Cari
        </button>
      </form>

      <Alert message={error} />

      {!loading && !error && data.length === 0 && (
        <div className="kosong">
          <span className="kosong-ikon">
            <svg
              viewBox="0 0 24 24"
              width="30"
              height="30"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l4 4" />
            </svg>
          </span>
          <h3>Belum ada barang</h3>
          <p>
            {cari || kategori
              ? "Coba kata kunci atau kategori yang lain."
              : jenis === "hilang"
                ? "Belum ada laporan barang hilang yang masih dicari."
                : "Belum ada barang temuan yang sudah diverifikasi Satpam."}
          </p>
        </div>
      )}

      <div className={`grid ${loading ? "memuat" : ""}`}>
        {data.map((barang) => (
          <KartuBarang key={barang.idLaporan} barang={barang} jenis={jenis} />
        ))}
      </div>

      {loading && data.length === 0 && (
        <div className="grid" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="kartu kartu-skeleton" />
          ))}
        </div>
      )}

      {meta && meta.totalHalaman > 1 && (
        <nav className="paging" aria-label="Halaman">
          <button
            type="button"
            disabled={halaman <= 1}
            onClick={() => ubahFilter({ cari, kategori, halaman: halaman - 1 })}
          >
            Sebelumnya
          </button>
          <span>
            Halaman {meta.halaman} dari {meta.totalHalaman}
          </span>
          <button
            type="button"
            disabled={halaman >= meta.totalHalaman}
            onClick={() => ubahFilter({ cari, kategori, halaman: halaman + 1 })}
          >
            Berikutnya
          </button>
        </nav>
      )}
    </section>
  );
}

export default Katalog;
