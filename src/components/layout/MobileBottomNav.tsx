import { useDressing } from '../../context/DressingContext';
import { AtelierIcon } from '../ui/AtelierIcon';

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
        <AtelierIcon name="dressing" size={20} />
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
          <AtelierIcon name="cabine" size={20} />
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
        <AtelierIcon name="agenda" size={20} />
        <span>Agenda</span>
      </button>
    </nav>
  );
}
