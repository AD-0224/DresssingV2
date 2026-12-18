import { useEffect, useRef, useState } from 'react';
import { useDressing } from '../../context/DressingContext';
import { AtelierIcon } from '../ui/AtelierIcon';
import { UiGlyph } from '../ui/UiGlyph';
import { WeatherQuickPopover } from '../weather/WeatherQuickPopover';

function getUserInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  let initials = '';
  for (const word of words) {
    if (word.length > 0) {
      initials = initials + word[0];
    }
  }
  return initials.slice(0, 2).toUpperCase();
}

export function TopBar() {
  const { page, setPage, isNight, toggleTheme, profile, wardrobe, aiDrawerOpen, openAI, closeAI } = useDressing();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const initials = getUserInitials(profile.name);
  const themeLabel = isNight ? 'Passer en mode jour' : 'Passer en mode nuit';

  useEffect(
    function () {
      if (!menuOpen) return;

      function handleClickOutside(event: MouseEvent) {
        if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
          setMenuOpen(false);
        }
      }

      function handleKeyDown(event: KeyboardEvent) {
        if (event.key === 'Escape') {
          setMenuOpen(false);
        }
      }

      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      return function () {
        document.removeEventListener('mousedown', handleClickOutside);
        document.removeEventListener('keydown', handleKeyDown);
      };
    },
    [menuOpen]
  );

  function handleNavigateFromMenu(target: 'profil' | 'statistiques') {
    setPage(target);
    setMenuOpen(false);
  }

  return (
    <header className="app-topbar">
      <div className="app-topbar-inner">
        <button
          type="button"
          className="topbar-brand"
          onClick={function () {
            setPage('dressing');
          }}
        >
          <span className="topbar-brand-mark" aria-hidden="true" />
          <span className="topbar-brand-text">
            Dressing <span className="sidebar-brand-accent">Numérique</span>
          </span>
        </button>

        <nav className="topbar-tabs" aria-label="Navigation principale">
          <button
            type="button"
            className={`topbar-tab ${page === 'dressing' ? 'active' : ''}`}
            onClick={function () {
              setPage('dressing');
            }}
          >
            <AtelierIcon name="dressing" size={18} />
            <span>Dressing &amp; Studio</span>
          </button>

          <button
            type="button"
            className={`topbar-tab ${page === 'calendrier' ? 'active' : ''}`}
            onClick={function () {
              setPage('calendrier');
            }}
          >
            <AtelierIcon name="agenda" size={18} />
            <span>Agenda &amp; Valises</span>
          </button>
        </nav>

        <div className="topbar-actions">
          <WeatherQuickPopover />

          <button
            type="button"
            className={`topbar-ai-btn ${aiDrawerOpen ? 'active' : ''}`}
            onClick={function () {
              if (aiDrawerOpen) {
                closeAI();
              } else {
                openAI();
              }
            }}
            aria-expanded={aiDrawerOpen}
            aria-label="Ouvrir le Styliste"
            title="Styliste"
          >
            <AtelierIcon name="stylist" size={17} />
            <span className="topbar-ai-label">Styliste</span>
          </button>

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            title={themeLabel}
            aria-label={themeLabel}
          >
            {isNight ? <AtelierIcon name="soleil" size={18} /> : <AtelierIcon name="lune" size={17} />}
          </button>

          <div className="popover-anchor" ref={menuRef}>
            <button
              type="button"
              className={`avatar-menu-trigger ${menuOpen ? 'active' : ''}`}
              onClick={function () {
                setMenuOpen(!menuOpen);
              }}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label={`Menu de ${profile.name}`}
            >
              <div className="ds-avatar ds-avatar-sm">
                {profile.userPhotoUrl ? <img src={profile.userPhotoUrl} alt={profile.name} /> : initials}
                <span className="ds-avatar-status" title="Profil actif" />
              </div>
              <UiGlyph name="chevron-down" size={13} className="avatar-chevron" />
            </button>

            {menuOpen && (
              <div className="profile-dropdown" role="menu">
                <div className="profile-dropdown-header">
                  <div className="list-row-title">{profile.name}</div>
                  <div className="caption">
                    {profile.stylePreference} • {wardrobe.length} pièces
                  </div>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  className={`profile-dropdown-item ${page === 'profil' ? 'active' : ''}`}
                  onClick={function () {
                    handleNavigateFromMenu('profil');
                  }}
                >
                  <AtelierIcon name="profil" size={18} />
                  <span>Mon Profil</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className={`profile-dropdown-item ${page === 'statistiques' ? 'active' : ''}`}
                  onClick={function () {
                    handleNavigateFromMenu('statistiques');
                  }}
                >
                  <AtelierIcon name="stats" size={18} />
                  <span>Statistiques &amp; Shopping</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
