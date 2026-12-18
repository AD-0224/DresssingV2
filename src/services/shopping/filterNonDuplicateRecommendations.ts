import { Garment, RecommendedProduct, StoreProduct } from '../../types/dressing';

function formatProductTitleFr(rawTitle: string, category: string): string {
  const lower = rawTitle.toLowerCase();
  if (lower.includes('snowboard') || lower.includes('3-in-1')) return 'Veste d’hiver imperméable 3\u2011en\u20111';
  if (lower.includes('moto') || lower.includes('biker')) return 'Veste motard simili cuir à capuche';
  if (lower.includes('rain jacket') || lower.includes('windbreaker')) return 'Imperméable coupe-vent léger';
  if (lower.includes('boat neck') || lower.includes('short sleeve')) return 'T-shirt fluide col bateau';
  if (lower.includes('moisture') || lower.includes('v-neck')) return 'Haut technique respirant col V';
  if (lower.includes('casual') && lower.includes('slim')) return 'T-shirt coton coupe ajustée';
  if (lower.includes('cotton jacket')) return 'Veste mi-saison en coton';
  if (lower.includes('slim fit')) return 'Pull léger coupe ajustée';
  if (lower.includes('bracelet')) return 'Bracelet chaîne minimaliste';
  if (lower.includes('ring') || lower.includes('plated')) return 'Bague fine dorée';
  if (lower.includes('earrings')) return 'Boucles d’oreilles épurées';
  if (category === 'jewelery') return 'Bijou minimaliste doré';
  return rawTitle.replace(/^[A-Z0-9\s'-]{4,18}\s/, '').slice(0, 48);
}

export function filterNonDuplicateRecommendations(
  products: StoreProduct[],
  wardrobe: Garment[]
): RecommendedProduct[] {
  const hasWaterproofShoes = wardrobe.some(function (g) {
    return g.category === 'Chaussures' && g.waterproof;
  });
  const hasAccessories = wardrobe.some(function (g) {
    return g.category === 'Accessoires';
  });
  const hasWarmCoat = wardrobe.some(function (g) {
    return g.category === 'Manteaux' && g.warmthLevel === 3;
  });

  const existingNames = wardrobe.map(function (g) {
    return g.name.toLowerCase();
  });

  const result: RecommendedProduct[] = [];

  for (const product of products) {
    if (result.length >= 6) break;

    const title = product.title.toLowerCase();
    let isDuplicate = false;

    for (const name of existingNames) {
      for (const word of name.split(' ')) {
        if (word.length > 4 && title.includes(word)) {
          isDuplicate = true;
          break;
        }
      }
      if (isDuplicate) break;
    }

    if (isDuplicate) continue;

    let gapReason = 'Complète vos looks existants sans doublon dans votre dressing.';
    if (product.category === 'jewelery' && !hasAccessories) {
      gapReason = 'Vous avez peu d’accessoires : cette pièce rehausse vos tenues minimalistes.';
    } else if (!hasWaterproofShoes && title.includes('jacket')) {
      gapReason = 'Renforce votre garde-robe mi-saison / pluie.';
    } else if (!hasWarmCoat) {
      gapReason = 'Apporte une couche supplémentaire pour les journées sous 12°C.';
    }

    result.push({
      ...product,
      title: formatProductTitleFr(product.title, product.category),
      gapReason
    });
  }

  return result;
}

