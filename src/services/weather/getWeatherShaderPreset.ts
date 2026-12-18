import { isRainyWeatherCode } from './isRainyWeatherCode';

export type WeatherMood = 'clear' | 'cloudy' | 'rain' | 'snow';

export interface WeatherShaderPreset {
  mood: WeatherMood;
  color1: [number, number, number];
  color2: [number, number, number];
  color3: [number, number, number];
  speed: number;
  scale: number;
  specular: number;
  sunAmount: number;
  rainAmount: number;
  snowAmount: number;
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  return [r, g, b];
}

export function resolveWeatherMood(weatherCode: number, precipitation: number): WeatherMood {
  if (weatherCode >= 71 && weatherCode <= 77) {
    return 'snow';
  }
  if (isRainyWeatherCode(weatherCode, precipitation)) {
    return 'rain';
  }
  if (weatherCode <= 1) {
    return 'clear';
  }
  return 'cloudy';
}

// Palettes éditoriales cohérentes Atelier Papier Écru (Jour) & Darkroom Espresso (Nuit) :
// - clear  : écru champagne / lumière zénithale douce (chaud, zéro orange, zéro bleu)
// - cloudy : écru pierre / lin mat (neutre et diffus)
// - rain   : ardoise parisienne fraîche (seul état bleu-gris minéral)
// - snow   : ivoire givré / craie lumineuse
const LIGHT_PRESETS: Record<WeatherMood, WeatherShaderPreset> = {
  clear: {
    mood: 'clear',
    color1: hexToRgbNorm('#efe9dc'),
    color2: hexToRgbNorm('#f5eedc'),
    color3: hexToRgbNorm('#e5dbc6'),
    speed: 0.18,
    scale: 1.15,
    specular: 0.26,
    sunAmount: 1,
    rainAmount: 0,
    snowAmount: 0
  },
  cloudy: {
    mood: 'cloudy',
    color1: hexToRgbNorm('#e4dfd6'),
    color2: hexToRgbNorm('#cfc8bc'),
    color3: hexToRgbNorm('#ece7de'),
    speed: 0.13,
    scale: 1.1,
    specular: 0.12,
    sunAmount: 0,
    rainAmount: 0,
    snowAmount: 0
  },
  rain: {
    mood: 'rain',
    color1: hexToRgbNorm('#d9dee1'),
    color2: hexToRgbNorm('#b3c0c8'),
    color3: hexToRgbNorm('#c9cfd2'),
    speed: 0.3,
    scale: 1.55,
    specular: 0.18,
    sunAmount: 0,
    rainAmount: 1,
    snowAmount: 0
  },
  snow: {
    mood: 'snow',
    color1: hexToRgbNorm('#f4f3ef'),
    color2: hexToRgbNorm('#e3e9ee'),
    color3: hexToRgbNorm('#ece9e2'),
    speed: 0.1,
    scale: 1.2,
    specular: 0.24,
    sunAmount: 0,
    rainAmount: 0,
    snowAmount: 1
  }
};

const DARK_PRESETS: Record<WeatherMood, WeatherShaderPreset> = {
  clear: {
    mood: 'clear',
    color1: hexToRgbNorm('#17130f'),
    color2: hexToRgbNorm('#2d251b'),
    color3: hexToRgbNorm('#423628'),
    speed: 0.16,
    scale: 1.15,
    specular: 0.22,
    sunAmount: 1,
    rainAmount: 0,
    snowAmount: 0
  },
  cloudy: {
    mood: 'cloudy',
    color1: hexToRgbNorm('#151210'),
    color2: hexToRgbNorm('#25201c'),
    color3: hexToRgbNorm('#362f29'),
    speed: 0.12,
    scale: 1.1,
    specular: 0.12,
    sunAmount: 0,
    rainAmount: 0,
    snowAmount: 0
  },
  rain: {
    mood: 'rain',
    color1: hexToRgbNorm('#0f1418'),
    color2: hexToRgbNorm('#1a2a35'),
    color3: hexToRgbNorm('#293b46'),
    speed: 0.3,
    scale: 1.55,
    specular: 0.2,
    sunAmount: 0,
    rainAmount: 1,
    snowAmount: 0
  },
  snow: {
    mood: 'snow',
    color1: hexToRgbNorm('#14171c'),
    color2: hexToRgbNorm('#27303a'),
    color3: hexToRgbNorm('#404a55'),
    speed: 0.1,
    scale: 1.2,
    specular: 0.24,
    sunAmount: 0,
    rainAmount: 0,
    snowAmount: 1
  }
};

export function getWeatherShaderPreset(
  weatherCode: number,
  precipitation: number,
  isNight: boolean
): WeatherShaderPreset {
  const mood = resolveWeatherMood(weatherCode, precipitation);
  return isNight ? DARK_PRESETS[mood] : LIGHT_PRESETS[mood];
}

