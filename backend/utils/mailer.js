const urlBrevo = "https://api.brevo.com/v3/smtp/email";
const batasWaktuEmailMs = 10000;

const ambilTautan = (text) => {
  const cocok = String(text || "").match(/https?:\/\/\S+/);
  return cocok ? cocok[0] : "";
};

const kirimEmail = async ({ to, subject, html, text }) => {
  try {
    const apiKey = (process.env.BREVO_API_KEY || "").trim();
    if (!apiKey) {
      console.log(`[VERIFIKASI] ${to}: ${ambilTautan(text)}`);
      return { terkirim: true };
    }

    const response = await fetch(urlBrevo, {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: process.env.MAIL_FROM_NAME,
          email: process.env.MAIL_FROM_EMAIL,
        },
        to: [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
      signal: AbortSignal.timeout(batasWaktuEmailMs),
    });

    if (!response.ok) {
      console.error(`[EMAIL] gagal kirim: status ${response.status}`);
      return { terkirim: false };
    }
    return { terkirim: true };
  } catch (err) {
    console.error(`[EMAIL] gagal kirim: ${err.message}`);
    return { terkirim: false };
  }
};

module.exports = { kirimEmail };
