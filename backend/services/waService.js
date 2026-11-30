const urlKirimFonnte = "https://api.fonnte.com/send";
const kodeNegaraIndonesia = "62";
const batasWaktuKirimMs = 10000;

// Nomor lokal 08... menjadi 628...; tanda + dan spasi dibuang.
const normalisasiNoWa = (noWa) => {
  if (typeof noWa !== "string" && typeof noWa !== "number") return "";
  const bersih = String(noWa).replace(/\+/g, "").replace(/ /g, "");
  if (!bersih) return "";
  if (bersih.startsWith("0")) return `${kodeNegaraIndonesia}${bersih.slice(1)}`;
  return bersih;
};

// Tidak pernah melempar: kegagalan kirim tidak boleh menggagalkan keputusan klaim.
const kirimWA = async (noWa, pesan) => {
  try {
    const target = normalisasiNoWa(noWa);
    if (!target) {
      console.log("[WA] nomor kosong, pengiriman dilewati");
      return { terkirim: false };
    }

    const token = (process.env.FONNTE_TOKEN || "").trim();
    if (!token) {
      console.log(`[WA-SANDBOX] ${target}: ${pesan}`);
      return { terkirim: true };
    }

    const body = new FormData();
    body.append("target", target);
    body.append("message", pesan);
    body.append("countryCode", kodeNegaraIndonesia);

    const response = await fetch(urlKirimFonnte, {
      method: "POST",
      headers: { Authorization: token },
      body,
      signal: AbortSignal.timeout(batasWaktuKirimMs),
    });
    const data = await response.json();
    const berhasil = data.status === true || data.Status === true;
    if (!berhasil) {
      console.warn(
        `[WA] gagal kirim: ${data.reason || data.Reason || "status false"}`,
      );
      return { terkirim: false };
    }
    return { terkirim: true };
  } catch (err) {
    console.warn(`[WA] gagal kirim: ${err.message}`);
    return { terkirim: false };
  }
};

module.exports = { kirimWA };
