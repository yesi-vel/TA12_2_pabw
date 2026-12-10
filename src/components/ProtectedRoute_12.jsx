import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext_12';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <div className="px-6 py-4 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25">
          Memeriksa sesi autentikasi...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}