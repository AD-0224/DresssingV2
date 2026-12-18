import { ChangeEvent, useEffect, useState } from 'react';
import { DayContextMode, Garment, GenderFilter, Occasion } from '../../types/dressing';
import { useDressing } from '../../context/DressingContext';
import { generateDailyOutfitSuggestion } from '../../domain/stylist/generateDailyOutfitSuggestion';
import { buildSystemPromptFromSkills } from '../../services/ai/buildSystemPromptFromSkills';
import { callOpenRouterAgent } from '../../services/ai/callOpenRouterAgent';
import { filterWardrobeByGender } from '../../utils/wardrobe/filterWardrobeByGender';
import { pickRandomGarment } from '../../utils/wardrobe/pickRandomGarment';
import { convertImageUrlToDataUrl } from '../../utils/media/convertImageUrlToDataUrl';
import { readImageFileAsDataUrl } from '../../utils/media/readImageFileAsDataUrl';
import { AtelierIcon } from '../ui/AtelierIcon';
import { UiGlyph } from '../ui/UiGlyph';
import { CameraModal } from '../wardrobe/CameraModal';
import { FittingRoomPanel, OutfitSlot } from './FittingRoomPanel';
import { SavedOutfitsList } from './SavedOutfitsList';

interface FittingRoomDrawerProps {
  genderTab: GenderFilter;
}

const DAY_MODES: Array<{ id: DayContextMode; label: string }> = [
  { id: 'auto', label: 'Auj.' },
  { id: 'lundi', label: 'Lundi' },
  { id: 'weekend', label: 'Week-end' },
  { id: 'ferie', label: 'Férié' },
  { id: 'vacances', label: 'Vacances' }
];

export function FittingRoomDrawer(props: FittingRoomDrawerProps) {
  const { genderTab } = props;
  const {
    wardrobe,
    outfits,
    events,
    holidays,
    profile,
    weather,
    skills,
    fittingRoomMode,
    selectedGarmentIds,
    closeFittingRoom,
    applyOutfitSelection,
    clearOutfitSelection,
    saveOutfit,
    saveSuggestedOutfit,
    toggleOutfitFavorite,
    deleteOutfit,
    updateProfilePhoto
  } = useDressing();

  const defaultAvatar =
    genderTab === 'Homme' || (profile.userPhotoUrl && profile.userPhotoUrl.includes('homme'))
      ? '/images/avatars/homme-corps.jpg'
      : '/images/avatars/femme-corps.jpg';

  const [dayMode, setDayMode] = useState<DayContextMode>('auto');
  const [fullBodyAvatar, setFullBodyAvatar] = useState<string>(defaultAvatar);
  const [extraOutfitPhoto, setExtraOutfitPhoto] = useState<string | null>(null);
  const [tryOnResult, setTryOnResult] = useState('');
  const [tryOnImageUrl, setTryOnImageUrl] = useState<string | null>(null);
  const [tryOnLoading, setTryOnLoading] = useState(false);
  const [cameraMode, setCameraMode] = useState<'selfie' | 'outfit' | null>(null);

  const genderPreference: 'Femme' | 'Homme' =
    genderTab === 'Homme' || (genderTab === 'Tout' && fullBodyAvatar.includes('homme'))
      ? 'Homme'
      : 'Femme';

  const dailySuggestion = generateDailyOutfitSuggestion({
    wardrobe,
    weather,
    events,
    holidays,
    genderPreference,
    mode: dayMode
  });

  // Synchronise l'avatar lorsque l'utilisateur bascule Femme / Homme
  useEffect(
    function () {
      if (genderTab === 'Homme') {
        setFullBodyAvatar('/images/avatars/homme-corps.jpg');
      } else if (genderTab === 'Femme') {
        setFullBodyAvatar('/images/avatars/femme-corps.jpg');
      }
    },
    [genderTab]
  );

  // Réinitialise l'image générée dès que les pièces changent
  useEffect(
    function () {
      setTryOnImageUrl(null);
    },
    [selectedGarmentIds]
  );

  const selectedGarments: Garment[] = [];
  for (const garment of wardrobe) {
    if (selectedGarmentIds.includes(garment.id)) {
      selectedGarments.push(garment);
    }
  }

  const topOrCoat = selectedGarments.find(function (g) {
    return g.category === 'Manteaux' || g.category === 'Hauts';
  });
  const secondTop = selectedGarments.find(function (g) {
    return (g.category === 'Hauts' || g.category === 'Manteaux') && (!topOrCoat || g.id !== topOrCoat.id);
  });
  const bottomOrDress = selectedGarments.find(function (g) {
    return g.category === 'Bas' || g.category === 'Robes & Ensembles';
  });
  const shoes = selectedGarments.find(function (g) {
    return g.category === 'Chaussures';
  });

  const outfitSlots: OutfitSlot[] = [
    { label: 'Manteau / Haut', item: topOrCoat },
    { label: 'Couche 2', item: secondTop },
    { label: 'Bas / Robe', item: bottomOrDress },
    { label: 'Chaussures', item: shoes }
  ];

  function handleSelectDayMode(nextMode: DayContextMode) {
    setDayMode(nextMode);
    const nextSuggestion = generateDailyOutfitSuggestion({
      wardrobe,
      weather,
      events,
      holidays,
      genderPreference,
      mode: nextMode
    });
    const ids = nextSuggestion.garments.map(function (g) {
      return g.id;
    });
    applyOutfitSelection(ids, true, 'daily');
  }

  function handleRandomize() {
    const pool = filterWardrobeByGender(wardrobe, genderTab);
    const picks = [
      pickRandomGarment(pool, ['Manteaux']),
      pickRandomGarment(pool, ['Hauts']),
      pickRandomGarment(pool, ['Bas', 'Robes & Ensembles']),
      pickRandomGarment(pool, ['Chaussures'])
    ];
    const nextIds: string[] = [];
    for (const item of picks) {
      if (item) nextIds.push(item.id);
    }
    if (nextIds.length > 0) {
      applyOutfitSelection(nextIds, true, 'free');
    }
  }

  async function handleUploadPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const dataUrl = await readImageFileAsDataUrl(file);
    setFullBodyAvatar(dataUrl);
    updateProfilePhoto(dataUrl);
  }

  function handleSaveLook(name: string, occasion: Occasion) {
    saveOutfit({
      id: `o-${Date.now()}`,
      name,
      garmentIds: selectedGarmentIds,
      occasion,
      isFavorite: false,
      createdAt: new Date().toISOString().slice(0, 10),
      aiGenerated: false
    });
  }

  function handleSaveDaily() {
    const ids = dailySuggestion.garments.map(function (g) {
      return g.id;
    });
    saveSuggestedOutfit(
      dailySuggestion.title,
      ids,
      dailySuggestion.occasion,
      dailySuggestion.reason
    );
  }

  async function handleRunTryOn() {
    if (selectedGarments.length === 0 && !extraOutfitPhoto) return;

    setTryOnLoading(true);
    setTryOnImageUrl(null);

    try {
      const systemPrompt = buildSystemPromptFromSkills(skills, profile, weather, wardrobe);
      const piecesList =
        selectedGarments
          .map(function (g) {
            return `${g.name} (${g.colorName}, ${g.material})`;
          })
          .join(', ') || 'la tenue photographiée';

      const prompt = `Habille la personne entière (de la tête aux pieds) sur la première image avec exactement ces vêtements : ${piecesList}. Conserve son visage, sa posture debout de la tête aux pieds et un fond studio papier écru neutre #f8f4ed. Donne ensuite un court avis stylistique en français sans emojis.`;

      const images: string[] = [];
      const avatarData = await convertImageUrlToDataUrl(fullBodyAvatar);
      if (avatarData) images.push(avatarData);
      if (extraOutfitPhoto && extraOutfitPhoto.startsWith('data:image')) {
        images.push(extraOutfitPhoto);
      }
      for (const garment of selectedGarments) {
        const garmentData = await convertImageUrlToDataUrl(garment.imageUrl);
        if (garmentData) images.push(garmentData);
      }

      const result = await callOpenRouterAgent({
        apiKey: profile.openRouterApiKey,
        systemPrompt,
        userText: prompt,
        imageUrls: images,
        requestImageOutput: true
      });

      setTryOnResult(result.text);
      if (result.generatedImageUrl) {
        setTryOnImageUrl(result.generatedImageUrl);
      }
    } finally {
      setTryOnLoading(false);
    }
  }

  function handleCameraCapture(dataUrl: string) {
    if (cameraMode === 'selfie') {
      setFullBodyAvatar(dataUrl);
      updateProfilePhoto(dataUrl);
    } else {
      setExtraOutfitPhoto(dataUrl);
    }
    setCameraMode(null);
  }

  return (
    <aside className="studio-cabine-panel" aria-label="Cabine d'essayage">
      <div className="card cabine-card stack-md">
        <div className="row-between">
          <div className="row-inline">
            <AtelierIcon name="cabine" size={20} />
            <h2 className="h2">Cabine d’essayage</h2>
          </div>

          <div className="row-inline">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleRandomize}
              title="Composer une tenue aléatoire"
              aria-label="Composer une tenue aléatoire"
            >
              <UiGlyph name="shuffle" size={14} />
            </button>
            {selectedGarmentIds.length > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={clearOutfitSelection}
                title="Vider la sélection"
                aria-label="Vider la sélection"
              >
                <UiGlyph name="trash" size={14} />
              </button>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={closeFittingRoom}
              aria-label="Fermer la cabine"
            >
              <UiGlyph name="close" size={16} />
            </button>
          </div>
        </div>

        {fittingRoomMode === 'daily' && (
          <div className="ai-bubble stack-xs">
            <div className="row-between">
              <span className="badge badge-warm">{dailySuggestion.contextLabel}</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleSaveDaily}>
                <UiGlyph name="heart" size={14} /> Favori
              </button>
            </div>
            <div className="list-row-title">{dailySuggestion.title}</div>
            <p className="caption">{dailySuggestion.reason}</p>
            <div className="tabs">
              {DAY_MODES.map(function (m) {
                return (
                  <button
                    key={m.id}
                    type="button"
                    className={`tab-pill ${dayMode === m.id ? 'active' : ''}`}
                    onClick={function () {
                      handleSelectDayMode(m.id);
                    }}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <FittingRoomPanel
          avatarUrl={fullBodyAvatar}
          tryOnImageUrl={tryOnImageUrl}
          tryOnResult={tryOnResult}
          tryOnLoading={tryOnLoading}
          extraOutfitPhoto={extraOutfitPhoto}
          slots={outfitSlots}
          canRunTryOn={selectedGarments.length > 0 || Boolean(extraOutfitPhoto)}
          onSelectAvatar={function (url) {
            setFullBodyAvatar(url);
            setTryOnImageUrl(null);
          }}
          onOpenCamera={setCameraMode}
          onUploadPhoto={handleUploadPhoto}
          onRunTryOn={handleRunTryOn}
        />

        <SavedOutfitsList
          outfits={outfits}
          selectedCount={selectedGarmentIds.length}
          onSaveLook={handleSaveLook}
          onApplyOutfit={function (ids) {
            applyOutfitSelection(ids, true, 'free');
          }}
          onToggleFavorite={toggleOutfitFavorite}
          onDeleteOutfit={deleteOutfit}
        />
      </div>

      {cameraMode && (
        <CameraModal
          title={cameraMode === 'selfie' ? 'Se prendre en photo (tête aux pieds)' : 'Photo d’une tenue'}
          initialFacingMode={cameraMode === 'selfie' ? 'user' : 'environment'}
          onCapture={handleCameraCapture}
          onClose={function () {
            setCameraMode(null);
          }}
        />
      )}
    </aside>
  );
}
