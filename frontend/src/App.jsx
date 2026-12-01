import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { useSiteConfig } from './context/SiteConfigContext.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import PublicSite from './pages/PublicSite.jsx';
import FullPageState from './components/ui/FullPageState.jsx';

function ProtectedRoute({ children }) {
  const { isAuthenticated, checking } = useAuth();
  if (checking) return <FullPageState loading />;
  return isAuthenticated ? children : <Navigate to="/painel/login" replace />;
}

export default function App() {
  const { config, error, loading } = useSiteConfig();

  if (loading) return <FullPageState loading />;
  if (error || !config) {
    return <FullPageState title="Não foi possível carregar o site" text="Tente novamente em alguns instantes." />;
  }

  return (
    <Routes>
      <Route path="/" element={<PublicSite />} />
      <Route path="/painel/login" element={<Login />} />
      <Route
        path="/painel"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
