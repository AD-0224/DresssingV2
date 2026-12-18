import { Bot } from 'lucide-react';
import { DressingProvider, useDressing } from './context/DressingContext';
import { WeatherAmbientBackdrop } from './components/weather/WeatherAmbientBackdrop';
import { TopBar } from './components/layout/TopBar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { ToastNotification } from './components/layout/ToastNotification';
import { AIAgentDrawer } from './components/ai/AIAgentDrawer';
import { WardrobePage } from './pages/WardrobePage';
import { CalendarTravelPage } from './pages/CalendarTravelPage';
import { StatsShoppingPage } from './pages/StatsShoppingPage';
import { ProfilePage } from './pages/ProfilePage';

function ActivePageView() {
  const { page } = useDressing();

  if (page === 'calendrier') return <CalendarTravelPage />;
  if (page === 'statistiques') return <StatsShoppingPage />;
  if (page === 'profil') return <ProfilePage />;
  return <WardrobePage />;
}

function AppShell() {
  const { aiDrawerOpen, openAI } = useDressing();

  return (
    <div className="app-shell">
      <WeatherAmbientBackdrop />
      <TopBar />

      <main className="main-content">
        <ActivePageView />
      </main>

      <MobileBottomNav />

      {!aiDrawerOpen && (
        <button type="button" className="btn btn-primary ai-fab" onClick={openAI}>
          <Bot size={18} />
          <span>Styliste IA</span>
        </button>
      )}

      <AIAgentDrawer />
      <ToastNotification />
    </div>
  );
}

export function App() {
  return (
    <DressingProvider>
      <AppShell />
    </DressingProvider>
  );
}

export default App;
