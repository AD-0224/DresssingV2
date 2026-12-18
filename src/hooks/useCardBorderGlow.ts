import { useEffect } from 'react';

const CARD_SELECTOR = '.garment-card, .shopping-card, .card';

function clearCardGlow(card: HTMLElement | null) {
  if (!card) return;
  card.style.setProperty('--glow-opacity', '0');
  card.style.removeProperty('--glow-size');
}

function updateCardGlow(card: HTMLElement, clientX: number, clientY: number, opacity: string, size: string) {
  const rect = card.getBoundingClientRect();
  const x = Math.round(clientX - rect.left);
  const y = Math.round(clientY - rect.top);
  card.style.setProperty('--glow-x', `${x}px`);
  card.style.setProperty('--glow-y', `${y}px`);
  card.style.setProperty('--glow-opacity', opacity);
  card.style.setProperty('--glow-size', size);
}

// Illumine subtilement la bordure de la carte uniquement du côté survolé (souris) ou touché (mobile/clic)
export function useCardBorderGlow() {
  useEffect(function () {
    let activeHoverCard: HTMLElement | null = null;
    let activeTouchCard: HTMLElement | null = null;
    let touchFadeTimer: number | null = null;
    let rafId = 0;
    let pendingEvent: PointerEvent | null = null;

    function findCard(target: EventTarget | null): HTMLElement | null {
      if (!(target instanceof Element)) return null;
      return target.closest<HTMLElement>(CARD_SELECTOR);
    }

    function flushPointerMove() {
      rafId = 0;
      const event = pendingEvent;
      pendingEvent = null;
      if (!event) return;

      const card = findCard(event.target);
      if (activeHoverCard && activeHoverCard !== card) {
        clearCardGlow(activeHoverCard);
      }

      activeHoverCard = card;
      if (card) {
        updateCardGlow(card, event.clientX, event.clientY, '0.78', '190px');
      }
    }

    function handlePointerMove(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      pendingEvent = event;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flushPointerMove);
      }
    }

    function handlePointerDown(event: PointerEvent) {
      const card = findCard(event.target);
      if (!card) return;

      if (touchFadeTimer !== null) {
        window.clearTimeout(touchFadeTimer);
        touchFadeTimer = null;
      }
      if (activeTouchCard && activeTouchCard !== card) {
        clearCardGlow(activeTouchCard);
      }

      activeTouchCard = card;
      updateCardGlow(card, event.clientX, event.clientY, '1', '235px');
    }

    function handlePointerRelease(event: PointerEvent) {
      const card = activeTouchCard;
      if (!card) return;

      if (event.pointerType === 'touch') {
        if (touchFadeTimer !== null) window.clearTimeout(touchFadeTimer);
        touchFadeTimer = window.setTimeout(function () {
          clearCardGlow(card);
          if (activeTouchCard === card) activeTouchCard = null;
          touchFadeTimer = null;
        }, 380);
        return;
      }

      // Souris : retour en douceur à l'intensité de survol si le curseur reste sur la carte
      const underPointer = findCard(event.target);
      if (underPointer === card) {
        updateCardGlow(card, event.clientX, event.clientY, '0.78', '190px');
      } else {
        clearCardGlow(card);
      }
      activeTouchCard = null;
    }

    function handleLeaveWindow() {
      clearCardGlow(activeHoverCard);
      activeHoverCard = null;
    }

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('pointerup', handlePointerRelease, { passive: true });
    document.addEventListener('pointercancel', handlePointerRelease, { passive: true });
    document.addEventListener('pointerleave', handleLeaveWindow, { passive: true });
    window.addEventListener('blur', handleLeaveWindow);

    return function () {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (touchFadeTimer !== null) window.clearTimeout(touchFadeTimer);
      clearCardGlow(activeHoverCard);
      clearCardGlow(activeTouchCard);
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('pointerup', handlePointerRelease);
      document.removeEventListener('pointercancel', handlePointerRelease);
      document.removeEventListener('pointerleave', handleLeaveWindow);
      window.removeEventListener('blur', handleLeaveWindow);
    };
  }, []);
}

