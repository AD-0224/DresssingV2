import { ChangeEvent, FormEvent, MouseEvent, useState } from 'react';
import { Camera, Sparkles, Upload, X } from 'lucide-react';
import {
  Garment,
  GarmentCategory,
  GarmentGender,
  MaterialType,
  Occasion,
  Season
} from '../../types/dressing';
import { useDressing } from '../../context/DressingContext';
import { extractDominantHexFromImage } from '../../services/colors/extractDominantHexFromImage';
import { identifyGarmentFromPhoto } from '../../services/ai/identifyGarmentFromPhoto';
import { resolveOpenRouterKey } from '../../services/ai/resolveOpenRouterKey';
import { convertImageUrlToDataUrl } from '../../utils/media/convertImageUrlToDataUrl';
import { readImageFileAsDataUrl } from '../../utils/media/readImageFileAsDataUrl';
import { makeGarmentIllustration } from '../../data/initialData';
import { CameraModal } from './CameraModal';

interface GarmentModalProps {
  initial?: Garment | null;
  onClose: () => void;
  onSave: (garment: Garment) => void;
}

const CATEGORIES: GarmentCategory[] = [
  'Hauts',
  'Bas',
  'Manteaux',
  'Chaussures',
  'Robes & Ensembles',
  'Accessoires'
];

const MATERIALS: MaterialType[] = [
  'Coton',
  'Laine',
  'Cachemire',
  'Lin',
  'Daim',
  'Cuir lisse',
  'Soie',
  'Denim',
  'Synthétique technique'
];

const OCCASIONS: Occasion[] = ['Travail', 'Week-end', 'Sport', 'Soirée', 'Voyage'];
const SEASONS: Season[] = ['Toutes saisons', 'Printemps', 'Été', 'Automne', 'Hiver'];

const CATEGORY_SHAPE_MAP: Record<GarmentCategory, 'coat' | 'top' | 'pants' | 'shoes' | 'dress' | 'bag'> = {
  Manteaux: 'coat',
  Hauts: 'top',
  Bas: 'pants',
  Chaussures: 'shoes',
  'Robes & Ensembles': 'dress',
  Accessoires: 'bag'
};

export function GarmentModal(props: GarmentModalProps) {
  const { initial, onClose, onSave } = props;
  const { profile } = useDressing();

  const [name, setName] = useState(initial ? initial.name : '');
  const [category, setCategory] = useState<GarmentCategory>(initial ? initial.category : 'Hauts');
  const [gender, setGender] = useState<GarmentGender>(initial && initial.gender ? initial.gender : 'Femme');
  const [colorHex, setColorHex] = useState(initial ? initial.colorHex : '#C8B39A');
  const [colorName, setColorName] = useState(initial ? initial.colorName : 'Sandy Beige');
  const [material, setMaterial] = useState<MaterialType>(initial ? initial.material : 'Coton');
  const [occasions, setOccasions] = useState<Occasion[]>(initial ? initial.occasions : ['Travail']);
  const [season, setSeason] = useState<Season>(initial ? initial.season : 'Toutes saisons');
  const [waterproof, setWaterproof] = useState(initial ? initial.waterproof : false);
  const [warmthLevel, setWarmthLevel] = useState<1 | 2 | 3>(initial ? initial.warmthLevel : 2);
  const [imageUrl, setImageUrl] = useState(initial ? initial.imageUrl : '');
  const [estimatedResalePrice, setEstimatedResalePrice] = useState(
    initial && initial.estimatedResalePrice !== undefined ? initial.estimatedResalePrice : 45
  );
  const [brand, setBrand] = useState(initial && initial.brand ? initial.brand : '');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [identifying, setIdentifying] = useState(false);
  const [aiStatus, setAiStatus] = useState<string | null>(null);

  async function runAiIdentification(photoUrl: string) {
    if (!photoUrl || identifying) return;
    setIdentifying(true);
    setAiStatus('Analyse IA du vêtement…');

    try {
      const resized = (await convertImageUrlToDataUrl(photoUrl)) || photoUrl;
      const detected = await identifyGarmentFromPhoto(resized, profile.openRouterApiKey);
      if (detected) {
        if (detected.nomVetement) setName(detected.nomVetement);
        if (detected.categorie) setCategory(detected.categorie);
        if (detected.couleur) setColorName(detected.couleur);
        if (detected.couleurHex) setColorHex(detected.couleurHex.toUpperCase());
        if (detected.saison) setSeason(detected.saison);
        setAiStatus('Champs pré-remplis automatiquement par l’IA ✓');
      } else {
        setAiStatus('Mode local : couleur dominante extraite (ajoutez une clé OpenRouter dans Profil pour l’identification IA).');
      }
    } finally {
      setIdentifying(false);
    }
  }

  async function applyPhotoDataUrl(dataUrl: string) {
    setImageUrl(dataUrl);
    const dominantColor = await extractDominantHexFromImage(dataUrl);
    setColorHex(dominantColor);
    setColorName(`Teinte extraite (${dominantColor})`);

    if (resolveOpenRouterKey(profile.openRouterApiKey)) {
      await runAiIdentification(dataUrl);
    } else {
      setAiStatus('Couleur dominante extraite automatiquement.');
    }
  }

  async function handleImageFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const dataUrl = await readImageFileAsDataUrl(file);
    await applyPhotoDataUrl(dataUrl);
  }

  function toggleOccasion(target: Occasion) {
    setOccasions(function (prev) {
      if (prev.includes(target)) {
        if (prev.length <= 1) return prev;
        return prev.filter(function (item) {
          return item !== target;
        });
      }
      return [...prev, target];
    });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;

    const finalImage =
      imageUrl || makeGarmentIllustration(name.trim(), colorHex, CATEGORY_SHAPE_MAP[category]);

    onSave({
      id: initial ? initial.id : `g-${Date.now()}`,
      name: name.trim(),
      category,
      gender,
      colorHex,
      colorName: colorName.trim() || colorHex,
      material,
      occasions,
      season,
      waterproof,
      warmthLevel,
      imageUrl: finalImage,
      isFavorite: initial ? initial.isFavorite : false,
      wearCount: initial ? initial.wearCount : 0,
      lastWornDate: initial ? initial.lastWornDate : undefined,
      estimatedResalePrice: Number(estimatedResalePrice) || 0,
      brand: brand.trim() || undefined
    });
  }

  function stopPropagation(event: MouseEvent) {
    event.stopPropagation();
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={stopPropagation}>
        <div className="modal-header">
          <h2 className="h2">{initial ? 'Modifier la pièce' : 'Ajouter un vêtement'}</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Fermer">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="stack-md">
          <div className="card modal-photo-card">
            <div className="photo-preview-box photo-preview-sm">
              {imageUrl ? <img src={imageUrl} alt="Aperçu" /> : <span className="caption">Aperçu</span>}
            </div>

            <div className="stack-xs btn-grow">
              <p className="form-label">Photo du vêtement (couleur &amp; identification IA)</p>
              <div className="row-wrap">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={function () {
                    setCameraOpen(true);
                  }}
                >
                  <Camera size={14} /> Prendre en photo
                </button>
                <label className="btn btn-secondary btn-sm">
                  <Upload size={14} /> Importer une image
                  <input type="file" accept="image/*" hidden onChange={handleImageFileChange} />
                </label>
                {imageUrl && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={identifying}
                    onClick={function () {
                      runAiIdentification(imageUrl);
                    }}
                  >
                    <Sparkles size={14} /> {identifying ? 'Analyse…' : 'Identifier par IA'}
                  </button>
                )}
              </div>
              {aiStatus && <p className="caption">{aiStatus}</p>}
            </div>
          </div>

          <div className="three-col-grid">
            <div className="form-group">
              <label className="form-label">Dressing</label>
              <select
                className="select-field"
                value={gender}
                onChange={function (e) {
                  setGender(e.target.value as GarmentGender);
                }}
              >
                <option value="Femme">Dressing Femme</option>
                <option value="Homme">Dressing Homme</option>
                <option value="Mixte">Mixte</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Nom de la pièce *</label>
              <input
                className="input-field"
                required
                placeholder="Ex. Trench-coat ceinturé"
                value={name}
                onChange={function (e) {
                  setName(e.target.value);
                }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Marque</label>
              <input
                className="input-field"
                placeholder="Ex. Sézane, COS…"
                value={brand}
                onChange={function (e) {
                  setBrand(e.target.value);
                }}
              />
            </div>
          </div>

          <div className="three-col-grid">
            <div className="form-group">
              <label className="form-label">Catégorie</label>
              <select
                className="select-field"
                value={category}
                onChange={function (e) {
                  setCategory(e.target.value as GarmentCategory);
                }}
              >
                {CATEGORIES.map(function (cat) {
                  return (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Matière</label>
              <select
                className="select-field"
                value={material}
                onChange={function (e) {
                  setMaterial(e.target.value as MaterialType);
                }}
              >
                {MATERIALS.map(function (mat) {
                  return (
                    <option key={mat} value={mat}>
                      {mat}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Saison</label>
              <select
                className="select-field"
                value={season}
                onChange={function (e) {
                  setSeason(e.target.value as Season);
                }}
              >
                {SEASONS.map(function (s) {
                  return (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="three-col-grid">
            <div className="form-group">
              <label className="form-label">Couleur dominante</label>
              <div className="row-inline">
                <input
                  type="color"
                  className="color-picker-native"
                  value={colorHex}
                  onChange={function (e) {
                    setColorHex(e.target.value.toUpperCase());
                  }}
                />
                <input
                  className="input-field"
                  value={colorName}
                  onChange={function (e) {
                    setColorName(e.target.value);
                  }}
                  placeholder="Nom de teinte"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Chaleur</label>
              <select
                className="select-field"
                value={warmthLevel}
                onChange={function (e) {
                  setWarmthLevel(Number(e.target.value) as 1 | 2 | 3);
                }}
              >
                <option value={1}>1 — Léger (été / intérieur)</option>
                <option value={2}>2 — Mi-saison</option>
                <option value={3}>3 — Chaud (&lt; 12 °C)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Valeur revente (€)</label>
              <input
                type="number"
                min={0}
                className="input-field"
                value={estimatedResalePrice}
                onChange={function (e) {
                  setEstimatedResalePrice(Number(e.target.value));
                }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Occasions</label>
            <div className="tabs">
              {OCCASIONS.map(function (occ) {
                return (
                  <button
                    type="button"
                    key={occ}
                    className={`tab-pill ${occasions.includes(occ) ? 'active' : ''}`}
                    onClick={function () {
                      toggleOccasion(occ);
                    }}
                  >
                    {occ}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="ds-checkbox">
            <input
              type="checkbox"
              checked={waterproof}
              onChange={function (e) {
                setWaterproof(e.target.checked);
              }}
            />
            Pièce imperméable (recommandée les jours de pluie)
          </label>

          <div className="row-end">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn btn-primary">
              {initial ? 'Enregistrer les modifications' : 'Ajouter au dressing'}
            </button>
          </div>
        </form>
      </div>

      {cameraOpen && (
        <CameraModal
          title="Prendre le vêtement en photo"
          initialFacingMode="environment"
          onCapture={async function (dataUrl) {
            setCameraOpen(false);
            await applyPhotoDataUrl(dataUrl);
          }}
          onClose={function () {
            setCameraOpen(false);
          }}
        />
      )}
    </div>
  );
}

