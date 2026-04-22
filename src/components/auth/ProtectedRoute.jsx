import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.jsx';

export default function ProtectedRoute() {
  const location = useLocation();
  const { user, loading, isConfigured } = useAuth();

  if (!isConfigured) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-paper px-4 text-center">
        <div className="panel max-w-sm p-6">
          <p className="text-lg font-black text-ink">Research Gym</p>
          <p className="mt-2 text-sm text-slate-500">正在检查登录状态...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
