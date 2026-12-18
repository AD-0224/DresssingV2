import { MouseEvent, useRef, useState, WheelEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Tag,
  Trash2
} from 'lucide-react';
import { Garment, GarmentCategory, GenderFilter } from '../types/dressing';
import { useDressing } from '../context/DressingContext';
import { getUnusedGarmentsForResale } from '../domain/stylist/getUnusedGarmentsForResale';
import { filterWardrobeByGender } from '../utils/wardrobe/filterWardrobeByGender';
import { PageHeader } from '../components/layout/PageHeader';
import { SegmentedControl, SegmentedOption } from '../components/ui/SegmentedControl';
import { EmptyState } from '../components/ui/EmptyState';
import { GarmentCard } from '../components/wardrobe/GarmentCard';
import { GarmentModal } from '../components/wardrobe/GarmentModal';

type FilterOption = 'Tout' | GarmentCategory | 'À vendre';

const FILTERS: FilterOption[] = [
  'Tout',
  'Hauts',
  'Bas',
  'Manteaux',
  'Chaussures',
  'Robes & Ensembles',
  'Accessoires',
  'À vendre'
];

const GENDER_OPTIONS: SegmentedOption<GenderFilter>[] = [
  { value: 'Femme', label: 'Dressing Femme' },
  { value: 'Homme', label: 'Dressing Homme' },
  { value: 'Tout', label: 'Tout voir' }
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
    addGarment,
    updateGarment,
    deleteGarment,
    toggleGarmentFavorite,
    incrementGarmentWear
  } = useDressing();

  const [genderTab, setGenderTab] = useState<GenderFilter>('Femme');
  const [viewMode, setViewMode] = useState<'carousel' | 'grid'>('carousel');
  const [activeFilter, setActiveFilter] = useState<FilterOption>('Tout');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Garment | null>(null);

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef({ isDown: false, startX: 0, scrollLeft: 0 });

  const unusedIds = getUnusedGarmentsForResale(wardrobe).map(function (g) {
    return g.id;
  });

  const genderWardrobe = filterWardrobeByGender(wardrobe, genderTab);
  const filteredGarments = genderWardrobe.filter(function (garment) {
    if (activeFilter === 'À vendre' && !unusedIds.includes(garment.id)) return false;
    if (activeFilter !== 'Tout' && activeFilter !== 'À vendre' && garment.category !== activeFilter) {
      return false;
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

  let pageTitle = `Mon Dressing (${filteredGarments.length} pièces)`;
  if (genderTab === 'Femme') pageTitle = `Dressing Femme (${filteredGarments.length})`;
  if (genderTab === 'Homme') pageTitle = `Dressing Homme (${filteredGarments.length})`;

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
    <div>
      <PageHeader
        kicker="GESTION DU GARDE-ROBE"
        title={pageTitle}
        actions={
          <>
            <SegmentedControl
              options={GENDER_OPTIONS}
              value={genderTab}
              onChange={setGenderTab}
              ariaLabel="Choix du dressing"
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={function () {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              <Plus size={16} /> Ajouter un vêtement
            </button>
          </>
        }
      />

      {unusedIds.length > 0 && (
        <div className="ai-bubble row-between section-block">
          <div>
            <strong>🏷️ Suggestion Revente :</strong> {unusedIds.length} pièce(s) n’ont presque pas été portées (≤ 3 fois). Mettez-les en vente pour alléger votre dressing.
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={function () {
              setActiveFilter('À vendre');
            }}
          >
            Voir les pièces à vendre
          </button>
        </div>
      )}

      <div className="row-between section-block">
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
                {filter}
              </button>
            );
          })}
        </div>

        <div className="row-wrap">
          <div className="search-input-wrap">
            <Search size={16} className="search-input-icon" />
            <input
              className="input-field search-input-field"
              placeholder="Rechercher matière, couleur…"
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
        <div className="section-header">
          <span className="caption">
            Faites défiler horizontalement ou utilisez les flèches pour parcourir vos vêtements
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
        <EmptyState message="Aucune pièce ne correspond à ces critères dans ce dressing." />
      ) : (
        <div
          ref={carouselRef}
          className={viewMode === 'carousel' ? 'wardrobe-carousel wardrobe-carousel--grab' : 'wardrobe-grid'}
          onWheel={handleWheelScroll}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDragging}
          onMouseLeave={stopDragging}
        >
          {filteredGarments.map(function (garment) {
            const isUnused = unusedIds.includes(garment.id);
            const resalePrice =
              garment.estimatedResalePrice !== undefined ? garment.estimatedResalePrice : 40;

            return (
              <GarmentCard
                key={garment.id}
                garment={garment}
                subtitle={`${garment.gender || 'Femme'} • ${garment.category} • ${garment.material} • Porté ${garment.wearCount}×`}
                onToggleFavorite={toggleGarmentFavorite}
                badges={
                  <>
                    {garment.waterproof && <span className="badge badge-sage">Imperméable</span>}
                    {garment.material === 'Daim' && <span className="badge badge-warm">Sensible pluie</span>}
                    {isUnused && (
                      <span className="badge badge-warm">
                        <Tag size={11} /> Revente ~{resalePrice}€
                      </span>
                    )}
                  </>
                }
                footer={
                  <>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm btn-grow"
                      onClick={function () {
                        incrementGarmentWear(garment.id);
                      }}
                    >
                      +1 porté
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

      {modalOpen && (
        <GarmentModal
          initial={editing}
          onClose={function () {
            setModalOpen(false);
          }}
          onSave={handleSaveGarment}
        />
      )}
    </div>
  );
}
