export function isRainyWeatherCode(code: number, precipitation: number): boolean {
  return precipitation > 0.2 || (code >= 51 && code <= 99);
}

