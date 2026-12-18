import { MouseEvent, useEffect, useRef, useState } from 'react';
import { AtelierIcon } from '../ui/AtelierIcon';
import { UiGlyph } from '../ui/UiGlyph';

interface CameraModalProps {
  title: string;
  initialFacingMode?: 'user' | 'environment';
  onCapture: (dataUrl: string) => void;
  onClose: () => void;
}

export function CameraModal(props: CameraModalProps) {
  const { title, initialFacingMode = 'user', onCapture, onClose } = props;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>(initialFacingMode);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  function stopStream() {
    if (!streamRef.current) return;
    for (const track of streamRef.current.getTracks()) {
      track.stop();
    }
    streamRef.current = null;
  }

  useEffect(
    function () {
      let cancelled = false;
      setReady(false);
      setError(null);
      stopStream();

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("Votre navigateur ne supporte pas l'accès direct à la caméra (HTTPS ou localhost requis).");
        return;
      }

      async function startCamera() {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode },
            audio: false
          });

          if (cancelled) {
            for (const track of stream.getTracks()) {
              track.stop();
            }
            return;
          }

          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            await videoRef.current.play().catch(function () {});
            setReady(true);
          }
        } catch {
          if (!cancelled) {
            setError("Impossible d'accéder à l'appareil photo. Vérifiez les permissions du navigateur.");
          }
        }
      }

      startCamera();

      return function () {
        cancelled = true;
        stopStream();
      };
    },
    [facingMode]
  );

  function handleSnap() {
    const video = videoRef.current;
    if (!video || !ready) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 720;
    canvas.height = video.videoHeight || 960;

    const context = canvas.getContext('2d');
    if (!context) return;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    stopStream();
    onCapture(dataUrl);
  }

  function handleSwitchCamera() {
    setFacingMode(function (current) {
      return current === 'user' ? 'environment' : 'user';
    });
  }

  function stopPropagation(event: MouseEvent) {
    event.stopPropagation();
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content camera-modal-box" onClick={stopPropagation}>
        <div className="modal-header">
          <h2 className="h2">{title}</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Fermer">
            <UiGlyph name="close" size={16} />
          </button>
        </div>

        {error ? (
          <div className="ai-bubble section-block">
            <p>{error}</p>
          </div>
        ) : (
          <div className="camera-stage">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`camera-video ${facingMode === 'user' ? 'camera-video--mirror' : ''}`}
            />
            {!ready && <span className="camera-loading-label">Initialisation de la caméra…</span>}
          </div>
        )}

        <div className="row-between">
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleSwitchCamera}>
            <UiGlyph name="refresh" size={14} /> Changer de caméra
          </button>

          <div className="row-inline">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
              Annuler
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSnap}
              disabled={!ready || Boolean(error)}
            >
              <AtelierIcon name="camera" size={16} /> Capturer la photo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

