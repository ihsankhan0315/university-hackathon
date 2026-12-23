import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer, Header, MobileBottomNav } from './components/Shell';
import { LandingPage } from './pages/LandingPage';
import { SearchPage } from './pages/SearchPage';
import { ExplorerPage } from './pages/ExplorerPage';
import { AuthPage } from './pages/AuthPage';
import { ProfileBuilderPage } from './pages/ProfileBuilderPage';
import { PublicProfilePage } from './pages/PublicProfilePage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';
import { InfoCenterPage } from './pages/InfoCenterPage';

function AppRouter() {
  const { route } = useApp();

  const renderView = () => {
    switch (route.view) {
      case 'landing':
        return <LandingPage />;
      case 'search':
        return <SearchPage />;
      case 'explorer':
        return <ExplorerPage />;
      case 'auth':
        return <AuthPage />;
      case 'builder':
        return <ProfileBuilderPage />;
      case 'profile':
        return <PublicProfilePage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'admin':
        return <AdminPage />;
      case 'info':
        return <InfoCenterPage />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FF] dark:bg-[#031427] text-[#0B1C30] dark:text-[#D3E4FE]">
      <Header />
      <main className="flex-1 flex flex-col">{renderView()}</main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
