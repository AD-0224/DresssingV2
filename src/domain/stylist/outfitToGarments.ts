import { Garment, Outfit } from '../../types/dressing';

export function outfitToGarments(outfit: Outfit, wardrobe: Garment[]): Garment[] {
  const matched: Garment[] = [];

  for (const id of outfit.garmentIds) {
    const found = wardrobe.find(function (garment) {
      return garment.id === id;
    });
    if (found) {
      matched.push(found);
    }
  }

  return matched;
}

