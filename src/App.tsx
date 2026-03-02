import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Suspense, lazy, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { ToastContainer } from './components/ui/Toast';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { Loader2 } from 'lucide-react';

const AuthPage = lazy(() => import('./components/auth/AuthPage').then(m => ({ default: m.AuthPage })));
const LandingPage = lazy(() => import('./pages/LandingPage').then(m => ({ default: m.LandingPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then(m => ({ default: m.ProjectsPage })));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage').then(m => ({ default: m.ProjectDetailPage })));
const MonitorsPage = lazy(() => import('./pages/MonitorsPage').then(m => ({ default: m.MonitorsPage })));
const MonitorDetailPage = lazy(() => import('./pages/MonitorDetailPage').then(m => ({ default: m.MonitorDetailPage })));
const InstantCheckPage = lazy(() => import('./pages/InstantCheckPage').then(m => ({ default: m.InstantCheckPage })));
const IndexingPage = lazy(() => import('./pages/IndexingPage').then(m => ({ default: m.IndexingPage })));
const AlertsPage = lazy(() => import('./pages/AlertsPage').then(m => ({ default: m.AlertsPage })));
const BillingPage = lazy(() => import('./pages/BillingPage').then(m => ({ default: m.BillingPage })));
const VideoPage = lazy(() => import('./pages/VideoPage').then(m => ({ default: m.VideoPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));
const GlossaryPage = lazy(() => import('./pages/seo/GlossaryPage').then(m => ({ default: m.GlossaryPage })));
const GlossaryTermPage = lazy(() => import('./pages/seo/GlossaryTermPage').then(m => ({ default: m.GlossaryTermPage })));
const ComparePage = lazy(() => import('./pages/seo/ComparePage').then(m => ({ default: m.ComparePage })));
const ComparisonDetailPage = lazy(() => import('./pages/seo/ComparisonDetailPage').then(m => ({ default: m.ComparisonDetailPage })));
const FreeToolsPage = lazy(() => import('./pages/seo/FreeToolsPage').then(m => ({ default: m.FreeToolsPage })));
const ExamplesPage = lazy(() => import('./pages/seo/ExamplesPage').then(m => ({ default: m.ExamplesPage })));
const ExampleDetailPage = lazy(() => import('./pages/seo/ExampleDetailPage').then(m => ({ default: m.ExampleDetailPage })));
const IntegrationsPage = lazy(() => import('./pages/seo/IntegrationsPage').then(m => ({ default: m.IntegrationsPage })));
const IntegrationDetailPage = lazy(() => import('./pages/seo/IntegrationDetailPage').then(m => ({ default: m.IntegrationDetailPage })));
const BestToolsPage = lazy(() => import('./pages/seo/BestToolsPage').then(m => ({ default: m.BestToolsPage })));
const BestToolsDetailPage = lazy(() => import('./pages/seo/BestToolsDetailPage').then(m => ({ default: m.BestToolsDetailPage })));
const PersonasPage = lazy(() => import('./pages/seo/PersonasPage').then(m => ({ default: m.PersonasPage })));
const PersonaDetailPage = lazy(() => import('./pages/seo/PersonaDetailPage').then(m => ({ default: m.PersonaDetailPage })));

// Feature pages
const GEOScorePage = lazy(() => import('./pages/GEOScorePage').then(m => ({ default: m.GEOScorePage })));

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background-primary">
      <Loader2 className="w-8 h-8 animate-spin text-accent" />
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  if (user) {
    return <Navigate to="/app/dashboard" replace />;
  }

  return <>{children}</>;
}

function LandingRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  if (user) {
    return <Navigate to="/app/dashboard" replace />;
  }

  return <>{children}</>;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Dashboard pages scroll inside <main id="main-scroll-area">, not the window
    const mainEl = document.getElementById('main-scroll-area');
    if (mainEl) {
      mainEl.scrollTo(0, 0);
    }
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route
            path="/"
            element={
              <LandingRoute>
                <LandingPage />
              </LandingRoute>
            }
          />

          <Route
            path="/login"
            element={
              <PublicRoute>
                <AuthPage mode="login" />
              </PublicRoute>
            }
          />

          <Route
            path="/register"
            element={
              <PublicRoute>
                <AuthPage mode="register" />
              </PublicRoute>
            }
          />

          <Route path="/glossary" element={<GlossaryPage />} />
          <Route path="/glossary/:slug" element={<GlossaryTermPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/compare/:slug" element={<ComparisonDetailPage />} />
          <Route path="/tools/serp-checker" element={<FreeToolsPage />} />
          <Route path="/examples" element={<ExamplesPage />} />
          <Route path="/examples/:slug" element={<ExampleDetailPage />} />
          <Route path="/integrations" element={<IntegrationsPage />} />
          <Route path="/integrations/:slug" element={<IntegrationDetailPage />} />
          <Route path="/best" element={<BestToolsPage />} />
          <Route path="/best/:slug" element={<BestToolsDetailPage />} />
          <Route path="/for" element={<PersonasPage />} />
          <Route path="/for/:slug" element={<PersonaDetailPage />} />

          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="projects/:hid" element={<ProjectDetailPage />} />
            <Route path="projects/:projectHid/monitors/:hid" element={<MonitorDetailPage />} />
            <Route path="monitors" element={<MonitorsPage />} />
            <Route path="monitors/:hid" element={<MonitorDetailPage />} />
            <Route path="geo-score" element={<GEOScorePage />} />
            <Route path="instant-check" element={<InstantCheckPage />} />
            <Route path="indexing" element={<IndexingPage />} />
            <Route path="alerts" element={<AlertsPage />} />
            <Route path="billing" element={<BillingPage />} />
          </Route>

          <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
          <Route path="/video" element={<VideoPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
          <ToastContainer />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
