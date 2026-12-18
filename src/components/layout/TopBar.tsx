import { Moon, Sun } from 'lucide-react';
import { useDressing } from '../../context/DressingContext';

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
  const { isNight, toggleTheme, profile, setPage } = useDressing();
  const initials = getUserInitials(profile.name);
  const themeLabel = isNight ? 'Passer en mode jour' : 'Passer en mode nuit';

  return (
    <div className="top-bar">
      <button
        type="button"
        className="theme-toggle-btn"
        onClick={toggleTheme}
        title={themeLabel}
        aria-label={themeLabel}
      >
        {isNight ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <button
        type="button"
        className="avatar-trigger-btn"
        onClick={function () {
          setPage('profil');
        }}
        title={`Profil : ${profile.name}`}
        aria-label={`Ouvrir le profil de ${profile.name}`}
      >
        <div className="ds-avatar">
          {profile.userPhotoUrl ? <img src={profile.userPhotoUrl} alt={profile.name} /> : initials}
          <span className="ds-avatar-status" title="Profil actif" />
        </div>
      </button>
    </div>
  );
}

