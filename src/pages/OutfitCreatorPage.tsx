import { ChangeEvent, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { Garment, GenderFilter, Occasion } from '../types/dressing';
import { useDressing } from '../context/DressingContext';
import { buildSystemPromptFromSkills } from '../services/ai/buildSystemPromptFromSkills';
import { callOpenRouterAgent } from '../services/ai/callOpenRouterAgent';
import { filterWardrobeByGender } from '../utils/wardrobe/filterWardrobeByGender';
import { pickRandomGarment } from '../utils/wardrobe/pickRandomGarment';
import { convertImageUrlToDataUrl } from '../utils/media/convertImageUrlToDataUrl';
import { readImageFileAsDataUrl } from '../utils/media/readImageFileAsDataUrl';
import { PageHeader } from '../components/layout/PageHeader';
import { SegmentedControl, SegmentedOption } from '../components/ui/SegmentedControl';
import { OutfitGarmentPicker } from '../components/outfit/OutfitGarmentPicker';
import { FittingRoomPanel, OutfitSlot } from '../components/outfit/FittingRoomPanel';
import { SavedOutfitsList } from '../components/outfit/SavedOutfitsList';
import { CameraModal } from '../components/wardrobe/CameraModal';

const GENDER_OPTIONS: SegmentedOption<GenderFilter>[] = [
  { value: 'Femme', label: 'Dressing Femme' },
  { value: 'Homme', label: 'Dressing Homme' },
  { value: 'Tout', label: 'Tout' }
];

export function OutfitCreatorPage() {
  const { wardrobe, outfits, profile, weather, skills, saveOutfit, updateProfilePhoto } = useDressing();

  const defaultAvatar =
    profile.userPhotoUrl && profile.userPhotoUrl.includes('homme')
      ? '/images/avatars/homme-corps.jpg'
      : '/images/avatars/femme-corps.jpg';

  const [genderFilter, setGenderFilter] = useState<GenderFilter>('Femme');
  const [selectedIds, setSelectedIds] = useState<string[]>(['g-1', 'g-2', 'g-3', 'g-9']);
  const [extraOutfitPhoto, setExtraOutfitPhoto] = useState<string | null>(null);
  const [tryOnResult, setTryOnResult] = useState('');
  const [tryOnImageUrl, setTryOnImageUrl] = useState<string | null>(null);
  const [tryOnLoading, setTryOnLoading] = useState(false);
  const [cameraMode, setCameraMode] = useState<'selfie' | 'outfit' | null>(null);
  const [fullBodyAvatar, setFullBodyAvatar] = useState<string>(defaultAvatar);

  const visibleWardrobe = filterWardrobeByGender(wardrobe, genderFilter);
  const selectedGarments = wardrobe.filter(function (g) {
    return selectedIds.includes(g.id);
  });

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

  function handleChangeGender(nextGender: GenderFilter) {
    setGenderFilter(nextGender);
    if (nextGender === 'Homme') setFullBodyAvatar('/images/avatars/homme-corps.jpg');
    if (nextGender === 'Femme') setFullBodyAvatar('/images/avatars/femme-corps.jpg');
  }

  function handleToggleSelect(garment: Garment) {
    setSelectedIds(function (prev) {
      if (prev.includes(garment.id)) {
        return prev.filter(function (id) {
          return id !== garment.id;
        });
      }
      const kept = prev.filter(function (id) {
        const existing = wardrobe.find(function (item) {
          return item.id === id;
        });
        return !existing || existing.category !== garment.category;
      });
      return [...kept, garment.id];
    });
    setTryOnImageUrl(null);
  }

  function handleRandomizeOutfit() {
    const picks = [
      pickRandomGarment(visibleWardrobe, ['Manteaux']),
      pickRandomGarment(visibleWardrobe, ['Hauts']),
      pickRandomGarment(visibleWardrobe, ['Bas', 'Robes & Ensembles']),
      pickRandomGarment(visibleWardrobe, ['Chaussures'])
    ];
    const nextIds: string[] = [];
    for (const item of picks) {
      if (item) nextIds.push(item.id);
    }
    if (nextIds.length > 0) {
      setSelectedIds(nextIds);
      setTryOnImageUrl(null);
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
      garmentIds: selectedIds,
      occasion,
      isFavorite: false,
      createdAt: new Date().toISOString().slice(0, 10),
      aiGenerated: false
    });
  }

  async function handleRunVirtualTryOn() {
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

      const prompt = `Habille la personne entière (de la tête aux pieds) sur la première image avec exactement ces vêtements : ${piecesList}. Conserve son visage, sa posture debout de la tête aux pieds et le fond studio beige #FAF7F2. Donne ensuite un court avis stylistique en français.`;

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
      setTryOnImageUrl(null);
    } else {
      setExtraOutfitPhoto(dataUrl);
    }
    setCameraMode(null);
  }

  return (
    <div>
      <PageHeader
        kicker="CABINE D’ESSAYAGE EN PIED"
        title="Créateur de tenues & Avatar entier"
        actions={
          <>
            <SegmentedControl
              options={GENDER_OPTIONS}
              value={genderFilter}
              onChange={handleChangeGender}
              ariaLabel="Choix du dressing"
            />
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleRandomizeOutfit}>
              <Shuffle size={14} /> Changer de tenue
            </button>
          </>
        }
      />

      <div className="two-col-grid grid-align-start section-block">
        <OutfitGarmentPicker
          garments={visibleWardrobe}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
        />

        <section className="stack-lg">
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
            onRunTryOn={handleRunVirtualTryOn}
          />

          <SavedOutfitsList
            outfits={outfits}
            selectedCount={selectedIds.length}
            onSaveLook={handleSaveLook}
            onApplyOutfit={function (ids) {
              setSelectedIds(ids);
              setTryOnImageUrl(null);
            }}
          />
        </section>
      </div>

      {cameraMode && (
        <CameraModal
          title={cameraMode === 'selfie' ? 'Se prendre en photo (tête aux pieds)' : 'Prendre en photo une tenue'}
          initialFacingMode={cameraMode === 'selfie' ? 'user' : 'environment'}
          onCapture={handleCameraCapture}
          onClose={function () {
            setCameraMode(null);
          }}
        />
      )}
    </div>
  );
}
