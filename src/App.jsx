import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext_12';
import Navbar from './components/Navbar_12';
import ProtectedRoute from './components/ProtectedRoute_12';
import DashboardPage from './pages/DashboardPage_12';
import ReportsPage from './pages/ReportsPage_12';
import ReportDetailPage from './pages/ReportDetailPage_12';
import ReportFormPage from './pages/ReportFormPage_12';
import ReportersPage from './pages/ReportersPage_12';
import LoginPage from './pages/LoginPage_12';
import RegisterPage from './pages/RegisterPage_12';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/reports/:id" element={<ReportDetailPage />} />
              <Route
                path="/reports/create"
                element={
                  <ProtectedRoute>
                    <ReportFormPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reports/:id/edit"
                element={
                  <ProtectedRoute>
                    <ReportFormPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/reporters" element={<ReportersPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="bg-slate-900/35 border-t border-white/15 py-4 text-center text-xs text-white/75">
            © CitaClean - Sistem Pelaporan Sungai Citarum (707012500112)
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}