import { ReactNode } from 'react';
import {
  BarChart3,
  Calendar,
  CloudSun,
  Heart,
  Home,
  Palette,
  Shirt,
  Sparkles,
  User
} from 'lucide-react';
import { AppPage } from '../../types/dressing';
import { useDressing } from '../../context/DressingContext';

interface NavItem {
  id: AppPage;
  label: string;
  icon: ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'accueil', label: 'Accueil', icon: <Home size={17} /> },
  { id: 'dressing', label: 'Mon Dressing', icon: <Shirt size={17} /> },
  { id: 'createur', label: 'Créateur & Essayage', icon: <Sparkles size={17} /> },
  { id: 'calendrier', label: 'Calendrier & Valises', icon: <Calendar size={17} /> },
  { id: 'meteo', label: 'Météo', icon: <CloudSun size={17} /> },
  { id: 'couleurs', label: 'Couleurs', icon: <Palette size={17} /> },
  { id: 'favoris', label: 'Favoris', icon: <Heart size={17} /> },
  { id: 'statistiques', label: 'Statistiques', icon: <BarChart3 size={17} /> },
  { id: 'profil', label: 'Profil', icon: <User size={17} /> }
];

export function Sidebar() {
  const { page, setPage } = useDressing();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2 className="h2 sidebar-brand-title">
          Dressing
          <br />
          <span className="sidebar-brand-accent">Numérique</span>
        </h2>
      </div>

      <nav className="sidebar-nav" aria-label="Navigation principale">
        {NAV_ITEMS.map(function (item) {
          const isActive = page === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={function () {
                setPage(item.id);
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

