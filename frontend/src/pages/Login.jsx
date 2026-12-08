import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest, saveToken } from "../api/client";
import Alert from "../components/Alert";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import Lipat from "../components/Lipat";
import useJudul from "../utils/useJudul";

function Login() {
  useJudul("Masuk");
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // Bagian sandi terbuka otomatis saat email diisi, atau lewat tombol panah.
  const [buka, setBuka] = useState(false);

  const handleEmail = (e) => {
    setEmail(e.target.value);
    if (e.target.value.trim()) setBuka(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!buka) {
      setBuka(true);
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      if (res.data.pengguna.role === "satpam") {
        setError("Akun petugas masuk lewat halaman Masuk Petugas.");
        return;
      }
      saveToken(res.data.token);
      const tujuan = location.state?.from?.pathname;
      navigate(
        typeof tujuan === "string" && tujuan.startsWith("/")
          ? tujuan
          : "/katalog",
        { replace: true },
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Masuk"
      subtitle="Lost & Found UIN Jakarta"
      buka={buka}
      onToggle={() => setBuka((b) => !b)}
    >
      <form onSubmit={handleSubmit} noValidate>
        <Alert message={error}>
          {error.includes("belum aktif") && (
            <Link to="/kirim-ulang-verifikasi">Kirim ulang tautan</Link>
          )}
        </Alert>

        <FormField
          id="email"
          label="Email Kampus"
          icon="mail"
          type="email"
          autoComplete="email"
          placeholder="Email resmi kampus"
          value={email}
          onChange={handleEmail}
          required
        />

        <Lipat buka={buka}>
          <FormField
            id="password"
            label="Kata Sandi"
            icon="lock"
            type="password"
            autoComplete="current-password"
            placeholder="Masukkan kata sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </Lipat>
      </form>

      <p className="auth-switch">
        Belum punya akun? <Link to="/registrasi">Daftar</Link>
      </p>
      <p className="auth-links">
        <Link to="/katalog">Lihat katalog tanpa masuk &rarr;</Link>
      </p>

      <Lipat buka={buka}>
        <p className="auth-staf">
          <Link className="link-gelap" to="/petugas">
            Masuk sebagai petugas
          </Link>
        </p>
      </Lipat>
    </AuthLayout>
  );
}

export default Login;
