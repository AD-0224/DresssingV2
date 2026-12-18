import { Garment, GenderFilter } from '../../types/dressing';

export function filterWardrobeByGender(wardrobe: Garment[], filter: GenderFilter): Garment[] {
  if (filter === 'Tout') {
    return wardrobe;
  }

  return wardrobe.filter(function (garment) {
    const gender = garment.gender || 'Femme';
    return gender === filter || gender === 'Mixte';
  });
}

