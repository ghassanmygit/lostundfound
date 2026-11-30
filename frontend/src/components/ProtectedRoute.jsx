import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getSession } from "../utils/auth";
import AppLayout from "./AppLayout";

function ProtectedRoute() {
  const location = useLocation();
  if (!getSession()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}

export default ProtectedRoute;
