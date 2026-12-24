import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";
import DashboardSatpam from "./pages/DashboardSatpam";
import DetailBarang from "./pages/DetailBarang";
import KirimUlangVerifikasi from "./pages/KirimUlangVerifikasi";
import Katalog from "./pages/Katalog";
import LaporBarang from "./pages/LaporBarang";
import LaporanSaya from "./pages/LaporanSaya";
import Login from "./pages/Login";
import VerifikasiEmail from "./pages/VerifikasiEmail";
import LoginPetugas from "./pages/LoginPetugas";
import Registrasi from "./pages/Registrasi";
import KlaimSaya from "./pages/KlaimSaya";
import KlaimSatpam from "./pages/KlaimSatpam";
import RiwayatSatpam from "./pages/RiwayatSatpam";
import PublicLayout from "./components/PublicLayout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/katalog" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verifikasi-email" element={<VerifikasiEmail />} />
        <Route path="/petugas" element={<LoginPetugas />} />
        <Route path="/registrasi" element={<Registrasi />} />
        <Route
          path="/kirim-ulang-verifikasi"
          element={<KirimUlangVerifikasi />}
        />

        <Route element={<PublicLayout />}>
          <Route path="/katalog" element={<Katalog key="temuan" />} />
          <Route path="/katalog/:id" element={<DetailBarang />} />
          <Route
            path="/hilang"
            element={<Katalog key="hilang" jenis="hilang" />}
          />
          <Route
            path="/hilang/:id"
            element={<DetailBarang key="hilang" jenis="hilang" />}
          />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/lapor" element={<LaporBarang />} />
          <Route path="/laporan-saya" element={<LaporanSaya />} />
          <Route path="/klaim-saya" element={<KlaimSaya />} />

          <Route element={<RoleRoute role="satpam" />}>
            <Route path="/satpam" element={<DashboardSatpam />} />
            <Route path="/satpam/klaim" element={<KlaimSatpam />} />
            <Route path="/satpam/riwayat" element={<RiwayatSatpam />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/katalog" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
