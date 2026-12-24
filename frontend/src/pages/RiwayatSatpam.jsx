import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest, clearToken } from "../api/client";
import FotoBarang from "../components/FotoBarang";
import useJudul from "../utils/useJudul";
import { formatWaktu, urlFoto } from "../utils/format";
import "./RiwayatSatpam.css";

const tabs = [
  { id: "timeline", label: "Timeline" },
  { id: "hilang", label: "Barang Hilang" },
  { id: "temuan", label: "Barang Temuan" },
  { id: "klaim", label: "Klaim" },
];

const jenisAktivitas = [
  ["LAPORAN_HILANG_DIBUAT", "Laporan barang hilang dibuat"],
  ["LAPORAN_TEMUAN_DIBUAT", "Laporan barang temuan dibuat"],
  ["TEMUAN_DIVERIFIKASI", "Barang temuan diverifikasi"],
  ["TEMUAN_DITOLAK", "Barang temuan ditolak"],
  ["KLAIM_DIAJUKAN", "Klaim diajukan"],
  ["KLAIM_DISETUJUI", "Klaim disetujui"],
  ["KLAIM_DITOLAK", "Klaim ditolak"],
  ["BARANG_DISERAHKAN", "Barang diserahkan kepada pemilik"],
  ["HILANG_DITEMUKAN", "Laporan hilang ditandai ditemukan"],
  ["HILANG_DITUTUP", "Laporan hilang ditutup"],
];

const statusDaftar = {
  hilang: ["Dicari", "Selesai"],
  temuan: ["Menunggu Verifikasi", "Tersedia", "Diklaim", "Selesai", "Ditolak"],
  klaim: ["Pending", "Disetujui", "Ditolak", "Selesai"],
};

const labelJenis = Object.fromEntries(jenisAktivitas);
const judulDaftar = {
  hilang: "Laporan Hilang",
  temuan: "Barang Temuan",
  klaim: "Klaim",
};

const makeQuery = (values) => {
  const query = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value) query.set(key, value);
  });
  return query.toString();
};

const buatRingkasanStatus = (rows, knownStatuses) => {
  const counts = new Map(rows.map(({ status, total }) => [status, total]));
  const statuses = new Set([...knownStatuses, ...counts.keys()]);
  return [...statuses].map((status) => ({
    status,
    total: counts.get(status) ?? 0,
  }));
};

const waktuTanggal = (value) =>
  new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));

function RiwayatSatpam() {
  useJudul("Riwayat Aktivitas");
  const navigate = useNavigate();
  const [tab, setTab] = useState("timeline");
  const [halaman, setHalaman] = useState(1);
  const [cari, setCari] = useState("");
  const [status, setStatus] = useState("");
  const [jenis, setJenis] = useState("");
  const [dari, setDari] = useState("");
  const [sampai, setSampai] = useState("");
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ringkasan, setRingkasan] = useState(null);
  const [ringkasanError, setRingkasanError] = useState("");
  const [pilihan, setPilihan] = useState(null);
  const [timelinePilihan, setTimelinePilihan] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const handleError = useCallback(
    (err) => {
      if (err.status === 401) {
        clearToken();
        navigate("/login", { replace: true });
        return true;
      }
      return false;
    },
    [navigate],
  );

  useEffect(() => {
    let aktif = true;
    apiRequest("/riwayat/ringkasan")
      .then((response) => {
        if (aktif) setRingkasan(response.data);
      })
      .catch((err) => {
        if (!aktif || handleError(err)) return;
        setRingkasanError(err.message);
      });
    return () => {
      aktif = false;
    };
  }, [handleError]);

  const muatData = useCallback(async () => {
    setLoading(true);
    setError("");
    const filter =
      tab === "timeline"
        ? { cari, jenis, dari, sampai, halaman, batas: 20 }
        : { cari, status, halaman, batas: 10 };
    try {
      const response = await apiRequest(
        `/riwayat/${tab}${makeQuery(filter) ? `?${makeQuery(filter)}` : ""}`,
      );
      setData(response.data);
      setMeta(response.meta);
    } catch (err) {
      if (handleError(err)) return;
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tab, cari, jenis, dari, sampai, status, halaman, handleError]);

  useEffect(() => {
    muatData();
  }, [muatData]);

  const grupTimeline = useMemo(() => {
    const groups = new Map();
    data.forEach((event) => {
      const key = waktuTanggal(event.waktu);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(event);
    });
    return [...groups.entries()];
  }, [data]);

  const gantiTab = (nextTab) => {
    setTab(nextTab);
    setHalaman(1);
    setCari("");
    setStatus("");
    setJenis("");
    setDari("");
    setSampai("");
    setPilihan(null);
  };

  const pilihBaris = async (item) => {
    setPilihan(item);
    setTimelinePilihan([]);
    setDetailLoading(true);
    setDetailError("");
    try {
      const response = await apiRequest(`/riwayat/laporan/${item.idLaporan}`);
      setTimelinePilihan(response.data);
    } catch (err) {
      if (handleError(err)) return;
      setDetailError(err.message);
    } finally {
      setDetailLoading(false);
    }
  };

  const totalHalaman = Math.max(meta?.totalHalaman ?? 1, 1);
  const daftarRingkasan = ringkasan
    ? [
        {
          key: "hilang",
          title: "Laporan Hilang",
          rows: buatRingkasanStatus(ringkasan.hilang, statusDaftar.hilang),
        },
        {
          key: "temuan",
          title: "Barang Temuan",
          rows: buatRingkasanStatus(ringkasan.temuan, statusDaftar.temuan),
        },
        {
          key: "klaim",
          title: "Klaim",
          rows: buatRingkasanStatus(ringkasan.klaim, statusDaftar.klaim),
        },
      ]
    : [];

  return (
    <section className="riwayat">
      <header className="riwayat-heading">
        <div>
          <h1 className="judul">Riwayat Aktivitas</h1>
          <p className="judul-sub">
            Pantau laporan, verifikasi, klaim, dan penyerahan barang.
          </p>
        </div>
      </header>

      {ringkasanError && (
        <p className="riwayat-error" role="alert">
          Ringkasan gagal dimuat: {ringkasanError}
        </p>
      )}
      {ringkasan && (
        <div className="riwayat-ringkasan">
          {daftarRingkasan.map((bagian) => (
            <article className="riwayat-summary" key={bagian.key}>
              <h2>{bagian.title}</h2>
              <ul>
                {bagian.rows.map((row) => (
                  <li key={row.status}>
                    <span>{row.status}</span>
                    <strong>{row.total}</strong>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}

      <div className="riwayat-tabs" role="tablist" aria-label="Jenis riwayat">
        {tabs.map((item) => (
          <button
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? "aktif" : ""}
            key={item.id}
            onClick={() => gantiTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "timeline" ? (
        <div className="riwayat-filters">
          <label>
            <span>Cari barang atau nama</span>
            <input
              type="search"
              value={cari}
              onChange={(event) => {
                setCari(event.target.value);
                setHalaman(1);
              }}
              placeholder="Cari barang atau orang"
            />
          </label>
          <label>
            <span>Jenis aktivitas</span>
            <select
              value={jenis}
              onChange={(event) => {
                setJenis(event.target.value);
                setHalaman(1);
              }}
            >
              <option value="">Semua aktivitas</option>
              {jenisAktivitas.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Dari tanggal</span>
            <input
              type="date"
              value={dari}
              onChange={(event) => {
                setDari(event.target.value);
                setHalaman(1);
              }}
            />
          </label>
          <label>
            <span>Sampai tanggal</span>
            <input
              type="date"
              value={sampai}
              onChange={(event) => {
                setSampai(event.target.value);
                setHalaman(1);
              }}
            />
          </label>
        </div>
      ) : (
        <div className="riwayat-filters">
          <label>
            <span>Cari barang atau nama</span>
            <input
              type="search"
              value={cari}
              onChange={(event) => {
                setCari(event.target.value);
                setHalaman(1);
              }}
              placeholder="Cari barang atau orang"
            />
          </label>
          <label>
            <span>Status</span>
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setHalaman(1);
              }}
            >
              <option value="">Semua status</option>
              {statusDaftar[tab].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {error && (
        <div className="riwayat-state riwayat-error" role="alert">
          <p>Data gagal dimuat: {error}</p>
          <button type="button" onClick={muatData}>
            Coba lagi
          </button>
        </div>
      )}
      {loading && <p className="riwayat-state">Memuat riwayat...</p>}
      {!loading && !error && data.length === 0 && (
        <p className="riwayat-state">Belum ada data untuk filter ini.</p>
      )}

      {!loading && !error && tab === "timeline" && data.length > 0 && (
        <div className="riwayat-timeline">
          {grupTimeline.map(([tanggal, events]) => (
            <section className="riwayat-date-group" key={tanggal}>
              <h2>{tanggal}</h2>
              <ol>
                {events.map((event) => (
                  <li
                    className={`riwayat-event riwayat-event-${event.jenisAktivitas.toLowerCase()}`}
                    key={event.idAktivitas}
                  >
                    <span className="riwayat-event-dot" aria-hidden="true" />
                    <time dateTime={event.waktu}>
                      {formatWaktu(event.waktu)}
                    </time>
                    <h3>{labelJenis[event.jenisAktivitas] ?? event.jenisAktivitas}</h3>
                    <p className="riwayat-event-item">{event.namaBarang}</p>
                    <p>
                      Pelaku: {event.namaPelaku || "Tidak tercatat"}
                      {event.nomorLoker && ` · Loker ${event.nomorLoker}`}
                    </p>
                    {event.keterangan && (
                      <p className="riwayat-note">{event.keterangan}</p>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}

      {!loading && !error && tab !== "timeline" && data.length > 0 && (
        <div className="riwayat-list">
          {data.map((item) => (
            <button
              type="button"
              className="riwayat-row"
              key={item.idLaporan ?? item.idKlaim}
              onClick={() => pilihBaris(item)}
            >
              <span className="riwayat-row-copy">
                <strong>{item.namaBarang}</strong>
                <span>
                  {tab === "klaim"
                    ? `Pengklaim: ${item.namaPengklaim || "Tidak diketahui"}`
                    : `Pelapor: ${item.namaPelapor || "Tidak diketahui"}`}
                </span>
                <span>
                  {item.lokasiPenitipan ||
                    item.lokasiTerakhir ||
                    item.lokasi ||
                    "Lokasi tidak tersedia"}
                  {item.nomorLoker && ` · Loker ${item.nomorLoker}`}
                </span>
              </span>
              <span className="riwayat-row-status">{item.status}</span>
            </button>
          ))}
        </div>
      )}

      {!loading && !error && meta && totalHalaman > 1 && (
        <nav className="riwayat-pagination" aria-label="Halaman riwayat">
          <button
            type="button"
            disabled={halaman <= 1}
            onClick={() => setHalaman((value) => value - 1)}
          >
            Sebelumnya
          </button>
          <span>
            Halaman {halaman} dari {totalHalaman} · {meta.total} data
          </span>
          <button
            type="button"
            disabled={halaman >= totalHalaman}
            onClick={() => setHalaman((value) => value + 1)}
          >
            Berikutnya
          </button>
        </nav>
      )}

      {pilihan && tab !== "timeline" && (
        <section className="riwayat-detail" aria-live="polite">
          <div className="riwayat-detail-heading">
            <div>
              <p className="riwayat-eyebrow">Detail {judulDaftar[tab]}</p>
              <h2>{pilihan.namaBarang}</h2>
            </div>
            <button type="button" onClick={() => setPilihan(null)}>
              Tutup
            </button>
          </div>
          <div className="riwayat-detail-grid">
            <div className="riwayat-detail-photo">
              <FotoBarang
                src={urlFoto(pilihan.fotoBarang)}
                alt={`Foto ${pilihan.namaBarang}`}
              />
            </div>
            <dl>
              <dt>Status</dt>
              <dd>{pilihan.status}</dd>
              <dt>Pelapor</dt>
              <dd>
                {pilihan.namaPelapor || "Tidak diketahui"}
                {pilihan.kontakPelapor && ` · ${pilihan.kontakPelapor}`}
              </dd>
              {pilihan.namaPengklaim && (
                <>
                  <dt>Pengklaim</dt>
                  <dd>
                    {pilihan.namaPengklaim}
                    {pilihan.kontakPengklaim &&
                      ` · ${pilihan.kontakPengklaim}`}
                  </dd>
                </>
              )}
              <dt>Lokasi</dt>
              <dd>
                {pilihan.lokasiPenitipan ||
                  pilihan.lokasiTerakhir ||
                  pilihan.lokasi ||
                  "Tidak tersedia"}
              </dd>
              {pilihan.nomorLoker && (
                <>
                  <dt>Loker</dt>
                  <dd>{pilihan.nomorLoker}</dd>
                </>
              )}
              {pilihan.alasanPenolakan && (
                <>
                  <dt>Alasan penolakan</dt>
                  <dd>{pilihan.alasanPenolakan}</dd>
                </>
              )}
              {pilihan.deskripsi && (
                <>
                  <dt>Deskripsi</dt>
                  <dd>{pilihan.deskripsi}</dd>
                </>
              )}
              {pilihan.fotoBukti && (
                <>
                  <dt>Foto bukti klaim</dt>
                  <dd>
                    <img
                      className="riwayat-proof"
                      src={urlFoto(pilihan.fotoBukti)}
                      alt={`Bukti klaim ${pilihan.namaBarang}`}
                    />
                  </dd>
                </>
              )}
            </dl>
          </div>

          <h3 className="riwayat-detail-subtitle">Timeline barang ini</h3>
          {detailError && (
            <p className="riwayat-error" role="alert">
              Timeline gagal dimuat: {detailError}
            </p>
          )}
          {detailLoading && <p>Memuat timeline barang...</p>}
          {!detailLoading && !detailError && timelinePilihan.length === 0 && (
            <p>Belum ada aktivitas untuk barang ini.</p>
          )}
          {!detailLoading && timelinePilihan.length > 0 && (
            <ol className="riwayat-detail-timeline">
              {timelinePilihan.map((event) => (
                <li key={event.idAktivitas}>
                  <time dateTime={event.waktu}>{formatWaktu(event.waktu)}</time>
                  <strong>
                    {labelJenis[event.jenisAktivitas] ?? event.jenisAktivitas}
                  </strong>
                  {event.keterangan && <span>{event.keterangan}</span>}
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </section>
  );
}

export default RiwayatSatpam;
