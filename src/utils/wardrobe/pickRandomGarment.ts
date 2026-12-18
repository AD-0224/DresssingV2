import { Garment } from '../../types/dressing';

export function pickRandomGarment(
  garments: Garment[],
  allowedCategories: Garment['category'][]
): Garment | undefined {
  const pool = garments.filter(function (garment) {
    return allowedCategories.includes(garment.category);
  });

  if (pool.length === 0) {
    return undefined;
  }

  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
}

