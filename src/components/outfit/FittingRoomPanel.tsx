import { ChangeEvent } from 'react';
import { Garment } from '../../types/dressing';
import { AtelierIcon } from '../ui/AtelierIcon';
import { UiGlyph } from '../ui/UiGlyph';

export interface OutfitSlot {
  label: string;
  item?: Garment;
}

interface FittingRoomPanelProps {
  avatarUrl: string;
  tryOnImageUrl: string | null;
  tryOnResult: string;
  tryOnLoading: boolean;
  extraOutfitPhoto: string | null;
  slots: OutfitSlot[];
  canRunTryOn: boolean;
  onSelectAvatar: (url: string) => void;
  onOpenCamera: (mode: 'selfie' | 'outfit') => void;
  onUploadPhoto: (event: ChangeEvent<HTMLInputElement>) => void;
  onRunTryOn: () => void;
}

export function FittingRoomPanel(props: FittingRoomPanelProps) {
  const {
    avatarUrl,
    tryOnImageUrl,
    tryOnResult,
    tryOnLoading,
    extraOutfitPhoto,
    slots,
    canRunTryOn,
    onSelectAvatar,
    onOpenCamera,
    onUploadPhoto,
    onRunTryOn
  } = props;

  return (
    <div className="stack-sm">
      <div className="row-between">
        <div className="row-wrap">
          <button
            type="button"
            className={`tab-pill ${avatarUrl.includes('femme-corps') ? 'active' : ''}`}
            onClick={function () {
              onSelectAvatar('/images/avatars/femme-corps.jpg');
            }}
          >
            Avatar Femme
          </button>
          <button
            type="button"
            className={`tab-pill ${avatarUrl.includes('homme-corps') ? 'active' : ''}`}
            onClick={function () {
              onSelectAvatar('/images/avatars/homme-corps.jpg');
            }}
          >
            Avatar Homme
          </button>
        </div>

        <div className="row-wrap">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={function () {
              onOpenCamera('selfie');
            }}
            title="Prendre ma photo"
          >
            <AtelierIcon name="camera" size={15} /> Ma photo
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={function () {
              onOpenCamera('outfit');
            }}
            title="Photographier une tenue"
          >
            <AtelierIcon name="camera" size={15} /> Tenue
          </button>
          <label className="btn btn-secondary btn-sm">
            <UiGlyph name="upload" size={13} /> Importer
            <input type="file" accept="image/*" hidden onChange={onUploadPhoto} />
          </label>
        </div>
      </div>

      <div className="fitting-booth">
        <div className="fitting-avatar-frame">
          <img src={tryOnImageUrl || avatarUrl} alt="Avatar complet de la tête aux pieds" />
          {tryOnImageUrl && (
            <span className="badge badge-sage fitting-badge-overlay">Essayage appliqué</span>
          )}
        </div>

        <div className="fitting-slots-col">
          <div className="caption">Sélection (de haut en bas)</div>

          {slots.map(function (slot) {
            return (
              <div key={slot.label} className="fitting-slot">
                {slot.item ? (
                  <>
                    <img src={slot.item.imageUrl} alt={slot.item.name} className="fitting-slot-thumb" />
                    <div className="fitting-slot-text">
                      <div className="caption">{slot.label}</div>
                      <div className="fitting-slot-name">{slot.item.name}</div>
                    </div>
                  </>
                ) : (
                  <div className="caption">{slot.label} : vide</div>
                )}
              </div>
            );
          })}

          {extraOutfitPhoto && (
            <div className="fitting-slot fitting-slot--accent">
              <img src={extraOutfitPhoto} alt="Photo tenue" className="fitting-slot-thumb" />
              <span className="caption">Photo tenue ajoutée</span>
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        className="btn btn-primary"
        onClick={onRunTryOn}
        disabled={tryOnLoading || !canRunTryOn}
      >
        <AtelierIcon name="stylist" size={16} />
        {tryOnLoading ? 'Préparation de votre essayage…' : 'Essayer sur l’avatar'}
      </button>

      {tryOnResult && (
        <div className="ai-bubble pre-wrap-note stack-xs">
          <div className="list-row-title">Avis styliste sur cette tenue</div>
          <div>{tryOnResult}</div>
        </div>
      )}
    </div>
  );
}
