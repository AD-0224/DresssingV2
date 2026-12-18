import { Bot } from 'lucide-react';
import { DressingProvider, useDressing } from './context/DressingContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { ToastNotification } from './components/layout/ToastNotification';
import { AIAgentDrawer } from './components/ai/AIAgentDrawer';
import { HomePage } from './pages/HomePage';
import { WardrobePage } from './pages/WardrobePage';
import { OutfitCreatorPage } from './pages/OutfitCreatorPage';
import { CalendarTravelPage } from './pages/CalendarTravelPage';
import { WeatherPage } from './pages/WeatherPage';
import { ColorsPage } from './pages/ColorsPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { StatsShoppingPage } from './pages/StatsShoppingPage';
import { ProfilePage } from './pages/ProfilePage';

function ActivePageView() {
  const { page } = useDressing();

  if (page === 'accueil') return <HomePage />;
  if (page === 'dressing') return <WardrobePage />;
  if (page === 'createur') return <OutfitCreatorPage />;
  if (page === 'calendrier') return <CalendarTravelPage />;
  if (page === 'meteo') return <WeatherPage />;
  if (page === 'couleurs') return <ColorsPage />;
  if (page === 'favoris') return <FavoritesPage />;
  if (page === 'statistiques') return <StatsShoppingPage />;
  return <ProfilePage />;
}

function AppShell() {
  const { aiDrawerOpen, openAI } = useDressing();

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <TopBar />
        <ActivePageView />
      </main>

      {!aiDrawerOpen && (
        <button type="button" className="btn btn-primary ai-fab" onClick={openAI}>
          <Bot size={18} /> Styliste IA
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
