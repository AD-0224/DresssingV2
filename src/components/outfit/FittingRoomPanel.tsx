import { ChangeEvent } from 'react';
import { Camera, Sparkles, Upload, Wand2 } from 'lucide-react';
import { Garment } from '../../types/dressing';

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
    <div className="card stack-md">
      <div className="row-between">
        <h2 className="h2">2. Avatar entier (tête aux pieds)</h2>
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
      </div>

      <div className="row-wrap">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={function () {
            onOpenCamera('selfie');
          }}
        >
          <Camera size={14} /> Prendre ma photo
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={function () {
            onOpenCamera('outfit');
          }}
        >
          <Camera size={14} /> Photo d’une tenue
        </button>
        <label className="btn btn-secondary btn-sm">
          <Upload size={14} /> Importer photo
          <input type="file" accept="image/*" hidden onChange={onUploadPhoto} />
        </label>
      </div>

      <div className="fitting-booth">
        <div className="fitting-avatar-frame">
          <img src={tryOnImageUrl || avatarUrl} alt="Avatar complet de la tête aux pieds" />
          {tryOnImageUrl && (
            <span className="badge badge-sage fitting-badge-overlay">Essayage IA appliqué</span>
          )}
        </div>

        <div className="fitting-slots-col">
          <div className="caption">Tenue sélectionnée (haut → bas)</div>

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
                  <div className="caption">{slot.label} : non sélectionné</div>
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
        <Wand2 size={16} />
        {tryOnLoading
          ? 'Habillage de l’avatar en cours…'
          : 'Habiller l’avatar avec cette tenue (IA)'}
      </button>

      {tryOnResult && (
        <div className="ai-bubble pre-wrap-note stack-xs">
          <div className="row-inline list-row-title">
            <Sparkles size={14} /> Avis styliste sur cette tenue
          </div>
          <div>{tryOnResult}</div>
        </div>
      )}
    </div>
  );
}

