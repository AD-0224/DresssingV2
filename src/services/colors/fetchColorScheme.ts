import axios from 'axios';
import { ColorHarmonyItem, HarmonyMode } from '../../types/dressing';

const FALLBACK_PALETTE: ColorHarmonyItem[] = [
  { hex: '#FAF7F2', name: 'Ivory Whisper' },
  { hex: '#EFE3CE', name: 'Vanilla Cream' },
  { hex: '#C8B39A', name: 'Sandy Beige' },
  { hex: '#826D5C', name: 'Warm Taupe' },
  { hex: '#3B322C', name: 'Moka Profond' }
];

export async function fetchColorScheme(
  hex: string,
  mode: HarmonyMode = 'analogic',
  count = 5
): Promise<ColorHarmonyItem[]> {
  const cleanHex = hex.replace('#', '').toUpperCase();
  let palette: ColorHarmonyItem[] = FALLBACK_PALETTE;

  try {
    const response = await axios.get('https://www.thecolorapi.com/scheme', {
      params: { hex: cleanHex, mode, count },
      timeout: 8000
    });

    const rawColors = Array.isArray(response.data?.colors) ? response.data.colors : [];
    if (rawColors.length > 0) {
      palette = [];
      for (const item of rawColors) {
        palette.push({
          hex: item.hex && item.hex.value ? item.hex.value : `#${cleanHex}`,
          name: item.name && item.name.value ? item.name.value : 'Teinte harmonisée'
        });
      }
    }
  } catch {
    palette = FALLBACK_PALETTE;
  } finally {
    // Fin de requête The Color API
  }

  return palette;
}

