import { Outlet } from "react-router-dom";
import AppLayout from "./AppLayout";

// Halaman yang boleh dibuka tanpa login (katalog dan detail barang).
function PublicLayout() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}

export default PublicLayout;
