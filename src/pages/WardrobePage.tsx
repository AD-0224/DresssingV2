import { MouseEvent, useRef, useState, WheelEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Pencil,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Trash2
} from 'lucide-react';
import { ColorHarmonyItem, Garment, GarmentCategory, GenderFilter } from '../types/dressing';
import { useDressing } from '../context/DressingContext';
import { getUnusedGarmentsForResale } from '../domain/stylist/getUnusedGarmentsForResale';
import { generateDailyOutfitSuggestion } from '../domain/stylist/generateDailyOutfitSuggestion';
import { isRainyWeatherCode } from '../services/weather/isRainyWeatherCode';
import { hexDistance } from '../services/colors/hexDistance';
import { filterWardrobeByGender } from '../utils/wardrobe/filterWardrobeByGender';
import { SegmentedControl, SegmentedOption } from '../components/ui/SegmentedControl';
import { EmptyState } from '../components/ui/EmptyState';
import { MinimalStudioBar } from '../components/wardrobe/MinimalStudioBar';
import { ColorHarmonyBar } from '../components/colors/ColorHarmonyBar';
import { ColorimetryModal } from '../components/colors/ColorimetryModal';
import { GarmentCard } from '../components/wardrobe/GarmentCard';
import { GarmentModal } from '../components/wardrobe/GarmentModal';
import { FittingRoomDrawer } from '../components/outfit/FittingRoomDrawer';

type FilterOption = 'Tout' | 'Favoris' | 'Adapté météo' | GarmentCategory | 'À vendre';

const FILTERS: FilterOption[] = [
  'Tout',
  'Favoris',
  'Adapté météo',
  'Hauts',
  'Bas',
  'Manteaux',
  'Chaussures',
  'Robes & Ensembles',
  'Accessoires',
  'À vendre'
];

const VIEW_OPTIONS: SegmentedOption<'carousel' | 'grid'>[] = [
  {
    value: 'carousel',
    title: 'Faire défiler',
    label: (
      <>
        <SlidersHorizontal size={13} className="icon-inline" />
        Défiler
      </>
    )
  },
  {
    value: 'grid',
    title: 'Vue grille',
    label: (
      <>
        <LayoutGrid size={13} className="icon-inline" />
        Grille
      </>
    )
  }
];

export function WardrobePage() {
  const {
    wardrobe,
    weather,
    events,
    holidays,
    profile,
    fittingRoomOpen,
    selectedGarmentIds,
    openFittingRoom,
    closeFittingRoom,
    toggleGarmentInOutfit,
    applyOutfitSelection,
    addGarment,
    updateGarment,
    deleteGarment,
    toggleGarmentFavorite,
    incrementGarmentWear
  } = useDressing();

  const [genderTab, setGenderTab] = useState<GenderFilter>('Femme');
  const [viewMode, setViewMode] = useState<'carousel' | 'grid'>('grid');
  const [activeFilter, setActiveFilter] = useState<FilterOption>('Tout');
  const [search, setSearch] = useState('');
  const [colorsOpen, setColorsOpen] = useState(false);
  const [colorFilterEnabled, setColorFilterEnabled] = useState(true);
  const [activePalette, setActivePalette] = useState<ColorHarmonyItem[]>([]);
  const [colorimetryOpen, setColorimetryOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Garment | null>(null);

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef({ isDown: false, startX: 0, scrollLeft: 0 });

  const isRaining = isRainyWeatherCode(weather.weatherCode, weather.precipitation);
  const isCold = weather.temperature < 12;

  const unusedIds = getUnusedGarmentsForResale(wardrobe).map(function (g) {
    return g.id;
  });

  const genderWardrobe = filterWardrobeByGender(wardrobe, genderTab);
  const filteredGarments = genderWardrobe.filter(function (garment) {
    if (activeFilter === 'Favoris' && !garment.isFavorite) return false;
    if (activeFilter === 'À vendre' && !unusedIds.includes(garment.id)) return false;
    if (activeFilter === 'Adapté météo') {
      if (isRaining && garment.material === 'Daim') return false;
      if (isCold && garment.warmthLevel === 1 && garment.category !== 'Accessoires') return false;
    }
    if (
      activeFilter !== 'Tout' &&
      activeFilter !== 'Favoris' &&
      activeFilter !== 'Adapté météo' &&
      activeFilter !== 'À vendre' &&
      garment.category !== activeFilter
    ) {
      return false;
    }

    if (colorsOpen && colorFilterEnabled && activePalette.length > 0) {
      const matchesColor = activePalette.some(function (swatch) {
        return hexDistance(garment.colorHex, swatch.hex) < 85;
      });
      if (!matchesColor) return false;
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        garment.name.toLowerCase().includes(q) ||
        garment.material.toLowerCase().includes(q) ||
        garment.colorName.toLowerCase().includes(q)
      );
    }

    return true;
  });

  function handleOpenDailyOutfit() {
    const genderPreference: 'Femme' | 'Homme' =
      genderTab === 'Homme' || (profile.userPhotoUrl && profile.userPhotoUrl.includes('homme'))
        ? 'Homme'
        : 'Femme';

    const daily = generateDailyOutfitSuggestion({
      wardrobe,
      weather,
      events,
      holidays,
      genderPreference,
      mode: 'auto'
    });

    const ids = daily.garments.map(function (g) {
      return g.id;
    });
    applyOutfitSelection(ids, true, 'daily');
  }

  function scrollCarousel(direction: 'left' | 'right') {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: direction === 'left' ? -540 : 540, behavior: 'smooth' });
  }

  function handleWheelScroll(event: WheelEvent<HTMLDivElement>) {
    if (viewMode !== 'carousel' || !carouselRef.current) return;
    const el = carouselRef.current;
    if (el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      event.preventDefault();
      el.scrollLeft = el.scrollLeft + event.deltaY;
    }
  }

  function handleMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (viewMode !== 'carousel' || !carouselRef.current) return;
    dragState.current = {
      isDown: true,
      startX: event.pageX - carouselRef.current.offsetLeft,
      scrollLeft: carouselRef.current.scrollLeft
    };
  }

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    if (!dragState.current.isDown || !carouselRef.current) return;
    event.preventDefault();
    const x = event.pageX - carouselRef.current.offsetLeft;
    carouselRef.current.scrollLeft = dragState.current.scrollLeft - (x - dragState.current.startX) * 1.3;
  }

  function stopDragging() {
    dragState.current.isDown = false;
  }

  function handleSaveGarment(saved: Garment) {
    if (editing) {
      updateGarment(saved);
    } else {
      addGarment(saved);
    }
    setModalOpen(false);
  }

  return (
    <div className="stack-md">
      <MinimalStudioBar
        genderTab={genderTab}
        onChangeGender={setGenderTab}
        isRaining={isRaining}
        isCold={isCold}
        weatherFilterActive={activeFilter === 'Adapté météo'}
        onToggleWeatherFilter={function () {
          setActiveFilter(activeFilter === 'Adapté météo' ? 'Tout' : 'Adapté météo');
        }}
        colorsOpen={colorsOpen}
        onToggleColors={function () {
          setColorsOpen(!colorsOpen);
        }}
        fittingRoomOpen={fittingRoomOpen}
        selectedCount={selectedGarmentIds.length}
        onOpenDailyOutfit={handleOpenDailyOutfit}
        onToggleFittingRoom={function () {
          if (fittingRoomOpen) {
            closeFittingRoom();
          } else {
            openFittingRoom('free');
          }
        }}
        onAddGarment={function () {
          setEditing(null);
          setModalOpen(true);
        }}
      />

      {colorsOpen && (
        <ColorHarmonyBar
          wardrobe={genderWardrobe}
          filterEnabled={colorFilterEnabled}
          onToggleFilter={function () {
            setColorFilterEnabled(!colorFilterEnabled);
          }}
          onPaletteChange={setActivePalette}
          onOpenColorimetry={function () {
            setColorimetryOpen(true);
          }}
          onClose={function () {
            setColorsOpen(false);
          }}
        />
      )}

      <div className={`studio-workspace ${fittingRoomOpen ? 'studio-workspace--with-cabine' : ''}`}>
        <div className="studio-wardrobe-col stack-md">
          <div className="row-between">
            <div className="tabs">
              {FILTERS.map(function (filter) {
                return (
                  <button
                    key={filter}
                    type="button"
                    className={`tab-pill ${activeFilter === filter ? 'active' : ''}`}
                    onClick={function () {
                      setActiveFilter(filter);
                    }}
                  >
                    {filter === 'Favoris' ? '♥ Favoris' : filter}
                  </button>
                );
              })}
            </div>

            <div className="row-wrap">
              <div className="search-input-wrap">
                <Search size={16} className="search-input-icon" />
                <input
                  className="input-field search-input-field"
                  placeholder={`Rechercher (${filteredGarments.length} pièces)…`}
                  value={search}
                  onChange={function (e) {
                    setSearch(e.target.value);
                  }}
                />
              </div>

              <SegmentedControl
                options={VIEW_OPTIONS}
                value={viewMode}
                onChange={setViewMode}
                ariaLabel="Mode d'affichage"
              />
            </div>
          </div>

          {viewMode === 'carousel' && filteredGarments.length > 0 && (
            <div className="row-between">
              <span className="caption">
                {filteredGarments.length} pièce(s) • Faites défiler horizontalement
              </span>
              <div className="row-inline">
                <button
                  type="button"
                  className="ds-icon-button"
                  onClick={function () {
                    scrollCarousel('left');
                  }}
                  aria-label="Défiler à gauche"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="ds-icon-button"
                  onClick={function () {
                    scrollCarousel('right');
                  }}
                  aria-label="Défiler à droite"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {filteredGarments.length === 0 ? (
            <EmptyState message="Aucune pièce ne correspond à ces filtres dans ce dressing." />
          ) : (
            <div
              ref={carouselRef}
              className={
                viewMode === 'carousel' ? 'wardrobe-carousel wardrobe-carousel--grab' : 'wardrobe-grid'
              }
              onWheel={handleWheelScroll}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={stopDragging}
              onMouseLeave={stopDragging}
            >
              {filteredGarments.map(function (garment) {
                const isUnused = unusedIds.includes(garment.id);
                const isSelected = selectedGarmentIds.includes(garment.id);
                const resalePrice =
                  garment.estimatedResalePrice !== undefined ? garment.estimatedResalePrice : 40;

                return (
                  <GarmentCard
                    key={garment.id}
                    garment={garment}
                    isSelected={isSelected}
                    subtitle={`${garment.category} • ${garment.material} • Porté ${garment.wearCount}×`}
                    onToggleFavorite={toggleGarmentFavorite}
                    badges={
                      <>
                        {garment.waterproof && <span className="badge badge-sage">Imperméable</span>}
                        {isRaining && garment.material === 'Daim' && (
                          <span className="badge badge-warm">Daim (pluie)</span>
                        )}
                        {isUnused && (
                          <span className="badge badge-warm">
                            <Tag size={11} /> ~{resalePrice}€
                          </span>
                        )}
                      </>
                    }
                    footer={
                      <>
                        <button
                          type="button"
                          className={`btn btn-sm btn-grow ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                          onClick={function () {
                            toggleGarmentInOutfit(garment, true);
                          }}
                        >
                          <Sparkles size={13} /> {isSelected ? 'Retirer' : 'Essayer'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={function () {
                            incrementGarmentWear(garment.id);
                          }}
                          title="Compter +1 porté"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={function () {
                            setEditing(garment);
                            setModalOpen(true);
                          }}
                          aria-label="Modifier"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={function () {
                            deleteGarment(garment.id);
                          }}
                          aria-label="Supprimer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    }
                  />
                );
              })}
            </div>
          )}
        </div>

        {fittingRoomOpen && <FittingRoomDrawer genderTab={genderTab} />}
      </div>

      {modalOpen && (
        <GarmentModal
          initial={editing}
          onClose={function () {
            setModalOpen(false);
          }}
          onSave={handleSaveGarment}
        />
      )}

      {colorimetryOpen && (
        <ColorimetryModal
          onClose={function () {
            setColorimetryOpen(false);
          }}
        />
      )}
    </div>
  );
}
