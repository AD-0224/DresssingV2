import { Garment, Occasion } from '../../types/dressing';

export function buildSmartPackingList(
  wardrobe: Garment[],
  days: number,
  avgTemp: number,
  hasRain: boolean,
  style: Occasion
): Garment[] {
  const usable = wardrobe.filter(function (garment) {
    return !(hasRain && garment.material === 'Daim');
  });

  const picked: Garment[] = [];

  function addUnique(garment?: Garment) {
    if (!garment) return;
    const exists = picked.some(function (item) {
      return item.id === garment.id;
    });
    if (!exists) {
      picked.push(garment);
    }
  }

  // 1 manteau adapté si temps frais ou pluie
  if (avgTemp < 16 || hasRain) {
    const bestCoat =
      usable.find(function (g) {
        return g.category === 'Manteaux' && (hasRain ? g.waterproof : true);
      }) ||
      usable.find(function (g) {
        return g.category === 'Manteaux';
      });
    addUnique(bestCoat);
  }

  // Hauts selon le nombre de jours (capsule 2 à 4 pièces)
  const topsCount = Math.min(Math.max(2, Math.ceil(days / 2)), 4);
  const matchingTops = usable
    .filter(function (g) {
      return g.category === 'Hauts' && (g.occasions.includes(style) || g.occasions.includes('Voyage'));
    })
    .slice(0, topsCount);

  for (const top of matchingTops) {
    addUnique(top);
  }

  const pickedTopsCount = picked.filter(function (g) {
    return g.category === 'Hauts';
  }).length;

  if (pickedTopsCount < 2) {
    const fallbackTops = usable
      .filter(function (g) {
        return g.category === 'Hauts';
      })
      .slice(0, 2);
    for (const top of fallbackTops) {
      addUnique(top);
    }
  }

  // 2 bas coordonnables
  const bottoms = usable
    .filter(function (g) {
      return g.category === 'Bas';
    })
    .slice(0, 2);
  for (const bottom of bottoms) {
    addUnique(bottom);
  }

  // Robe / ensemble si soirée ou séjour >= 3 jours
  if (style === 'Soirée' || days >= 3) {
    addUnique(
      usable.find(function (g) {
        return g.category === 'Robes & Ensembles';
      })
    );
  }

  // Paire de chaussures adaptée à la pluie
  addUnique(
    usable.find(function (g) {
      return g.category === 'Chaussures' && (hasRain ? g.waterproof : true);
    })
  );

  return picked;
}

