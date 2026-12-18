import { useDressing } from '../../context/DressingContext';

export function ToastNotification() {
  const { toast } = useDressing();

  if (!toast) {
    return null;
  }

  return (
    <div className="toast-pill" role="status" aria-live="polite">
      {toast}
    </div>
  );
}

