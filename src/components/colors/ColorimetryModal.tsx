import { ChangeEvent, MouseEvent, useState } from 'react';
import { Camera, Sparkles, Upload, X } from 'lucide-react';
import { ColorimetryResult } from '../../types/dressing';
import { useDressing } from '../../context/DressingContext';
import { resolveOpenRouterKey } from '../../services/ai/resolveOpenRouterKey';
import { runColorimetryPipeline } from '../../services/ai/runColorimetryPipeline';
import { readImageFileAsDataUrl } from '../../utils/media/readImageFileAsDataUrl';
import { convertImageUrlToDataUrl } from '../../utils/media/convertImageUrlToDataUrl';
import { CameraModal } from '../wardrobe/CameraModal';

interface ColorimetryModalProps {
  onClose: () => void;
}

type PhotoSlotKey = 'fullBody' | 'face' | 'wrist';

interface PhotoSlotConfig {
  key: PhotoSlotKey;
  label: string;
  hint: string;
  facingMode: 'user' | 'environment';
}

const PHOTO_SLOTS: PhotoSlotConfig[] = [
  { key: 'fullBody', label: '1. Plein pied', hint: 'Debout de la tête aux pieds', facingMode: 'environment' },
  { key: 'face', label: '2. Visage', hint: 'Portrait net à la lumière naturelle', facingMode: 'user' },
  { key: 'wrist', label: '3. Poignet', hint: 'Intérieur du poignet (veines visibles)', facingMode: 'environment' }
];

export function ColorimetryModal(props: ColorimetryModalProps) {
  const { onClose } = props;
  const { profile, setPage } = useDressing();

  const [photos, setPhotos] = useState<Record<PhotoSlotKey, string>>({
    fullBody: '',
    face: '',
    wrist: ''
  });
  const [cameraSlot, setCameraSlot] = useState<PhotoSlotConfig | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authError, setAuthError] = useState(false);
  const [result, setResult] = useState<ColorimetryResult | null>(null);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);

  const hasApiKey = Boolean(resolveOpenRouterKey(profile.openRouterApiKey));
  const allPhotosReady = Boolean(photos.fullBody && photos.face && photos.wrist);

  async function handleFileSelect(slotKey: PhotoSlotKey, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const rawUrl = await readImageFileAsDataUrl(file);
    const resized = (await convertImageUrlToDataUrl(rawUrl)) || rawUrl;
    setPhotos(function (prev) {
      return { ...prev, [slotKey]: resized };
    });
    setError(null);
  }

  async function handleRunAnalysis() {
    if (!allPhotosReady || loading) return;

    setLoading(true);
    setError(null);
    setAuthError(false);
    setResult(null);
    setGeneratedImages([]);

    try {
      const output = await runColorimetryPipeline(
        [photos.fullBody, photos.face, photos.wrist],
        profile.openRouterApiKey
      );

      if (!output.ok || !output.colorimetrie) {
        setAuthError(Boolean(output.authError));
        setError(output.erreur || "Impossible d'exécuter le bilan colorimétrique.");
      } else {
        setResult(output.colorimetrie);
        setGeneratedImages(output.images || []);
      }
    } catch {
      setError("Erreur réseau lors de l'analyse colorimétrique.");
    } finally {
      setLoading(false);
    }
  }

  function stopPropagation(event: MouseEvent) {
    event.stopPropagation();
  }

  const fiche = result ? result.resultat_dressing : null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content modal-wide" onClick={stopPropagation}>
        <div className="modal-header">
          <div>
            <h2 className="h2">Bilan Colorimétrie IA (3 photos)</h2>
            <p className="caption">
              Validation photo → Saison &amp; palette 16 couleurs (60/30/10) → Visuels personnalisés.
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Fermer">
            <X size={18} />
          </button>
        </div>

        <div className="stack-md">
          <div className="three-col-grid">
            {PHOTO_SLOTS.map(function (slot) {
              const currentUrl = photos[slot.key];
              return (
                <div key={slot.key} className="card colorimetry-slot-card stack-sm">
                  <div>
                    <div className="list-row-title">{slot.label}</div>
                    <p className="caption">{slot.hint}</p>
                  </div>

                  <div className="colorimetry-preview">
                    {currentUrl ? (
                      <img src={currentUrl} alt={slot.label} />
                    ) : (
                      <span className="caption">Aucune photo</span>
                    )}
                  </div>

                  <div className="row-wrap">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={function () {
                        setCameraSlot(slot);
                      }}
                    >
                      <Camera size={13} /> Caméra
                    </button>
                    <label className="btn btn-secondary btn-sm">
                      <Upload size={13} /> Importer
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={function (e) {
                          handleFileSelect(slot.key, e);
                        }}
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>

          {error && (
            <div className="ds-alert ds-alert-danger row-between">
              <span>{error}</span>
              {(authError || !hasApiKey) && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={function () {
                    onClose();
                    setPage('profil');
                  }}
                >
                  Configurer ma clé API →
                </button>
              )}
            </div>
          )}

          <div className="row-between">
            <span className="caption">
              {hasApiKey
                ? '✓ Clé API OpenRouter détectée et prête.'
                : 'Aucune clé API détectée : ajoutez VITE_OPENROUTER_API_KEY dans .env ou dans Profil.'}
            </span>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!allPhotosReady || loading}
              onClick={handleRunAnalysis}
            >
              <Sparkles size={16} />
              {loading ? 'Analyse colorimétrique en cours…' : 'Lancer mon bilan colorimétrie'}
            </button>
          </div>

          {fiche && (
            <div className="ai-bubble stack-md">
              <div className="row-between">
                <div>
                  <span className="badge badge-warm">Votre saison</span>
                  <h3 className="h2">
                    {fiche.saison} {fiche.sous_saison}
                  </h3>
                </div>
                {fiche.metaux_recommandes && fiche.metaux_recommandes.length > 0 && (
                  <span className="badge">Métaux : {fiche.metaux_recommandes.join(', ')}</span>
                )}
              </div>

              <p>{fiche.vos_couleurs}</p>

              <div className="stack-xs">
                <div className="list-row-title">Palette 16 couleurs (règle 60 / 30 / 10)</div>
                <div className="colorimetry-swatches-grid">
                  {fiche.couleurs_recommandees.map(function (c, idx) {
                    return (
                      <div key={`${c.hex}-${idx}`} className="color-strip-item">
                        <div className="color-strip-fill" style={{ backgroundColor: c.hex }} />
                        <span className="caption">{c.nom}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="three-col-grid">
                <div className="list-row-item stack-xs">
                  <strong>Couleurs à éviter</strong>
                  <span className="caption">{fiche.couleurs_a_eviter_resume}</span>
                </div>
                <div className="list-row-item stack-xs">
                  <strong>Maquillage</strong>
                  <span className="caption">
                    {fiche.maquillage?.blush || ''} • {fiche.maquillage?.rouge_a_levres || ''}
                  </span>
                </div>
                <div className="list-row-item stack-xs">
                  <strong>Accessoires</strong>
                  <span className="caption">
                    {fiche.accessoires?.bijoux || ''} • {fiche.accessoires?.lunettes || ''}
                  </span>
                </div>
              </div>

              {generatedImages.length > 0 && (
                <div className="stack-xs">
                  <div className="list-row-title">Visuels générés ({generatedImages.length})</div>
                  <div className="colorimetry-visuals-grid">
                    {generatedImages.map(function (url, idx) {
                      return (
                        <img
                          key={idx}
                          src={url}
                          alt={`Visuel colorimétrie ${idx + 1}`}
                          className="colorimetry-visual-img"
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {cameraSlot && (
        <CameraModal
          title={cameraSlot.label}
          initialFacingMode={cameraSlot.facingMode}
          onCapture={async function (dataUrl) {
            const resized = (await convertImageUrlToDataUrl(dataUrl)) || dataUrl;
            const slotKey = cameraSlot.key;
            setPhotos(function (prev) {
              return { ...prev, [slotKey]: resized };
            });
            setCameraSlot(null);
            setError(null);
          }}
          onClose={function () {
            setCameraSlot(null);
          }}
        />
      )}
    </div>
  );
}
