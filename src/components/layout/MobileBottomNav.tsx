import { Calendar, Shirt, Sparkles } from 'lucide-react';
import { useDressing } from '../../context/DressingContext';

export function MobileBottomNav() {
  const {
    page,
    setPage,
    fittingRoomOpen,
    openFittingRoom,
    closeFittingRoom,
    selectedGarmentIds
  } = useDressing();

  const isDressingActive = page === 'dressing' && !fittingRoomOpen;
  const isCabineActive = page === 'dressing' && fittingRoomOpen;
  const isCalendarActive = page === 'calendrier';

  return (
    <nav className="mobile-bottom-nav" aria-label="Navigation mobile">
      <button
        type="button"
        className={`mobile-nav-btn ${isDressingActive ? 'active' : ''}`}
        onClick={function () {
          closeFittingRoom();
          setPage('dressing');
        }}
      >
        <Shirt size={19} />
        <span>Dressing</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-btn ${isCabineActive ? 'active' : ''}`}
        onClick={function () {
          if (isCabineActive) {
            closeFittingRoom();
          } else {
            openFittingRoom('free');
          }
        }}
      >
        <span className="mobile-nav-icon-wrap">
          <Sparkles size={19} />
          {selectedGarmentIds.length > 0 && (
            <span className="mobile-nav-badge">{selectedGarmentIds.length}</span>
          )}
        </span>
        <span>Cabine</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-btn ${isCalendarActive ? 'active' : ''}`}
        onClick={function () {
          closeFittingRoom();
          setPage('calendrier');
        }}
      >
        <Calendar size={19} />
        <span>Agenda</span>
      </button>
    </nav>
  );
}
