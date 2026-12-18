import { ChangeEvent, FormEvent, useState } from 'react';
import { UserProfile } from '../types/dressing';
import { useDressing } from '../context/DressingContext';
import { searchCityCoordinates } from '../services/weather/searchCityCoordinates';
import { readImageFileAsDataUrl } from '../utils/media/readImageFileAsDataUrl';
import { PageHeader } from '../components/layout/PageHeader';
import { AtelierIcon } from '../components/ui/AtelierIcon';
import { UiGlyph } from '../components/ui/UiGlyph';
import { CameraModal } from '../components/wardrobe/CameraModal';

const STYLES: UserProfile['stylePreference'][] = ['Minimaliste', 'Chic', 'Streetwear', 'Classique'];

export function ProfilePage() {
  const { profile, saveProfile, resetAllData, setPage } = useDressing();

  const [form, setForm] = useState<UserProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  async function handlePhotoFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const dataUrl = await readImageFileAsDataUrl(file);
    setForm(function (prev) {
      return { ...prev, userPhotoUrl: dataUrl };
    });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    let updatedProfile: UserProfile = { ...form };

    if (form.city !== profile.city) {
      const coords = await searchCityCoordinates(form.city);
      if (coords) {
        updatedProfile = {
          ...updatedProfile,
          city: coords.name,
          latitude: coords.latitude,
          longitude: coords.longitude
        };
      }
    }

    saveProfile(updatedProfile);
    setSavedNotice(true);
    window.setTimeout(function () {
      setSavedNotice(false);
    }, 3000);
  }

  return (
    <div>
      <PageHeader
        kicker="COMPTE & PRÉFÉRENCES"
        title="Mon Profil"
        actions={
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={function () {
              setPage('dressing');
            }}
          >
            <UiGlyph name="arrow-left" size={14} /> Retour au Dressing
          </button>
        }
      />

      <form onSubmit={handleSubmit} className="profile-form">
        <section className="card stack-md">
          <div className="row-inline">
            <AtelierIcon name="profil" size={20} />
            <h2 className="h2">Informations &amp; Style</h2>
          </div>

          <div className="two-col-grid">
            <div className="form-group">
              <label className="form-label">Nom complet</label>
              <input
                className="input-field"
                value={form.name}
                onChange={function (e) {
                  setForm({ ...form, name: e.target.value });
                }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Ville par défaut</label>
              <input
                className="input-field"
                value={form.city}
                onChange={function (e) {
                  setForm({ ...form, city: e.target.value });
                }}
              />
            </div>
          </div>

          <div className="two-col-grid">
            <div className="form-group">
              <label className="form-label">Préférence stylistique</label>
              <select
                className="select-field"
                value={form.stylePreference}
                onChange={function (e) {
                  setForm({ ...form, stylePreference: e.target.value as UserProfile['stylePreference'] });
                }}
              >
                {STYLES.map(function (styleName) {
                  return (
                    <option key={styleName} value={styleName}>
                      {styleName}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Morphologie</label>
              <input
                className="input-field"
                value={form.morphology}
                onChange={function (e) {
                  setForm({ ...form, morphology: e.target.value });
                }}
              />
            </div>
          </div>
        </section>

        <section className="card stack-md">
          <h2 className="h2">Mensurations</h2>
          <div className="measurements-grid">
            <div className="form-group">
              <label className="form-label">Taille (cm)</label>
              <input
                type="number"
                className="input-field"
                value={form.measurements.heightCm}
                onChange={function (e) {
                  setForm({
                    ...form,
                    measurements: { ...form.measurements, heightCm: Number(e.target.value) }
                  });
                }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Taille haut</label>
              <input
                className="input-field"
                value={form.measurements.topSize}
                onChange={function (e) {
                  setForm({
                    ...form,
                    measurements: { ...form.measurements, topSize: e.target.value }
                  });
                }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Taille bas</label>
              <input
                className="input-field"
                value={form.measurements.bottomSize}
                onChange={function (e) {
                  setForm({
                    ...form,
                    measurements: { ...form.measurements, bottomSize: e.target.value }
                  });
                }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Pointure</label>
              <input
                type="number"
                className="input-field"
                value={form.measurements.shoeSize}
                onChange={function (e) {
                  setForm({
                    ...form,
                    measurements: { ...form.measurements, shoeSize: Number(e.target.value) }
                  });
                }}
              />
            </div>
          </div>
        </section>

        <section className="card stack-sm">
          <div className="row-inline">
            <AtelierIcon name="camera" size={20} />
            <h2 className="h2">Ma photo pour l’essayage virtuel</h2>
          </div>
          <p className="caption">
            Prenez-vous en photo avec votre appareil photo ou importez un portrait pour les simulations d’essayage.
          </p>

          <div className="row-wrap">
            <div className="photo-preview-box">
              {form.userPhotoUrl ? (
                <img src={form.userPhotoUrl} alt="Portrait utilisateur" />
              ) : (
                <span className="caption">Aucune photo</span>
              )}
            </div>

            <div className="stack-sm">
              <div className="row-wrap">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={function () {
                    setCameraOpen(true);
                  }}
                >
                  <AtelierIcon name="camera" size={15} /> Prendre une photo
                </button>
                <label className="btn btn-secondary btn-sm">
                  <UiGlyph name="upload" size={13} /> Importer une photo
                  <input type="file" accept="image/*" hidden onChange={handlePhotoFile} />
                </label>
              </div>

              <div className="row-wrap">
                <span className="caption">Ou choisir un avatar :</span>
                <button
                  type="button"
                  className={`tab-pill ${form.userPhotoUrl === '/images/avatars/femme.jpg' ? 'active' : ''}`}
                  onClick={function () {
                    setForm({ ...form, userPhotoUrl: '/images/avatars/femme.jpg' });
                  }}
                >
                  Avatar Femme
                </button>
                <button
                  type="button"
                  className={`tab-pill ${form.userPhotoUrl === '/images/avatars/homme.jpg' ? 'active' : ''}`}
                  onClick={function () {
                    setForm({ ...form, userPhotoUrl: '/images/avatars/homme.jpg' });
                  }}
                >
                  Avatar Homme
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="row-between">
          <button type="button" className="btn btn-danger" onClick={resetAllData}>
            <UiGlyph name="refresh" size={14} /> Réinitialiser mon dressing
          </button>

          <div className="row-inline">
            {savedNotice && (
              <span className="badge badge-sage">
                <UiGlyph name="check" size={12} /> Profil enregistré
              </span>
            )}
            <button type="submit" className="btn btn-primary">
              Enregistrer le profil
            </button>
          </div>
        </div>
      </form>

      {cameraOpen && (
        <CameraModal
          title="Prendre ma photo de profil"
          initialFacingMode="user"
          onCapture={function (dataUrl) {
            setForm(function (prev) {
              return { ...prev, userPhotoUrl: dataUrl };
            });
            setCameraOpen(false);
          }}
          onClose={function () {
            setCameraOpen(false);
          }}
        />
      )}
    </div>
  );
}
