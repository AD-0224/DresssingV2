import { Garment } from '../../types/dressing';

export function getUnusedGarmentsForResale(wardrobe: Garment[]): Garment[] {
  return wardrobe.filter(function (garment) {
    return garment.wearCount <= 3;
  });
}

