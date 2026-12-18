import { useState } from 'react';
import { ColorHarmonyItem, Garment, GarmentCategory, GenderFilter } from '../types/dressing';
import { useDressing } from '../context/DressingContext';
import { getUnusedGarmentsForResale } from '../domain/stylist/getUnusedGarmentsForResale';
import { generateDailyOutfitSuggestion } from '../domain/stylist/generateDailyOutfitSuggestion';
import { isRainyWeatherCode } from '../services/weather/isRainyWeatherCode';
import { hexDistance } from '../services/colors/hexDistance';
import { filterWardrobeByGender } from '../utils/wardrobe/filterWardrobeByGender';
import { AtelierIcon } from '../components/ui/AtelierIcon';
import { UiGlyph } from '../components/ui/UiGlyph';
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
  const [activeFilter, setActiveFilter] = useState<FilterOption>('Tout');
  const [search, setSearch] = useState('');
  const [colorsOpen, setColorsOpen] = useState(false);
  const [colorFilterEnabled, setColorFilterEnabled] = useState(true);
  const [activePalette, setActivePalette] = useState<ColorHarmonyItem[]>([]);
  const [colorimetryOpen, setColorimetryOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Garment | null>(null);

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
          <div className="studio-filter-strip">
            <div className="studio-category-tabs" role="tablist" aria-label="Filtres de catégories">
              {FILTERS.map(function (filter) {
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={activeFilter === filter}
                    className={`tab-pill ${activeFilter === filter ? 'active' : ''}`}
                    onClick={function () {
                      setActiveFilter(filter);
                    }}
                  >
                    <span>{filter}</span>
                  </button>
                );
              })}
            </div>

            <div className="studio-filter-tools">
              <div className="search-input-wrap">
                <UiGlyph name="search" size={14} className="search-input-icon" />
                <input
                  id="wardrobe-search"
                  name="wardrobe-search"
                  className="input-field search-input-field"
                  aria-label="Rechercher dans le dressing"
                  placeholder={`Rechercher (${filteredGarments.length})…`}
                  value={search}
                  onChange={function (e) {
                    setSearch(e.target.value);
                  }}
                />
              </div>
            </div>
          </div>

          {filteredGarments.length === 0 ? (
            <EmptyState message="Aucune pièce ne correspond à ces filtres dans ce dressing." />
          ) : (
            <div className="wardrobe-grid">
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
                            <AtelierIcon name="etiquette" size={13} /> ~{resalePrice}€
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
                          {isSelected ? 'Retirer' : 'Essayer'}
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
                          <UiGlyph name="edit" size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={function () {
                            deleteGarment(garment.id);
                          }}
                          aria-label="Supprimer"
                        >
                          <UiGlyph name="trash" size={13} />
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
