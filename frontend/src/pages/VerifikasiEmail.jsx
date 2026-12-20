import { Link, Navigate, useSearchParams } from "react-router-dom";
import Alert from "../components/Alert";
import AuthLayout from "../components/AuthLayout";
import useJudul from "../utils/useJudul";

function VerifikasiEmail() {
  useJudul("Verifikasi Email");
  const [params] = useSearchParams();
  const status = params.get("status");

  if (status === "berhasil") {
    return (
      <AuthLayout title="Email Terverifikasi" subtitle="Akun Anda sudah aktif">
        <Alert
          type="ok"
          message="Akun Anda sudah aktif dan bisa digunakan untuk masuk."
        />
        <Link className="btn btn-link" to="/login">
          Masuk
        </Link>
      </AuthLayout>
    );
  }

  if (status === "gagal") {
    return (
      <AuthLayout
        title="Verifikasi Gagal"
        subtitle="Tautan tidak dapat digunakan"
      >
        <Alert
          type="error"
          message="Tautan verifikasi tidak valid atau sudah digunakan."
        />
        <Link className="btn btn-link" to="/kirim-ulang-verifikasi">
          Kirim ulang tautan
        </Link>
        <p className="auth-switch">
          Kembali ke <Link to="/login">Masuk</Link>
        </p>
      </AuthLayout>
    );
  }

  if (status === "galat") {
    return (
      <AuthLayout title="Terjadi Kesalahan">
        <Alert
          type="error"
          message="Terjadi kesalahan pada server. Coba buka tautan itu lagi sebentar lagi."
        />
        <p className="auth-switch">
          Kembali ke <Link to="/login">Masuk</Link>
        </p>
      </AuthLayout>
    );
  }

  return <Navigate to="/login" replace />;
}

export default VerifikasiEmail;
