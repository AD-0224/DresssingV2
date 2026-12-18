export interface BrandSearchLink {
  name: string;
  url: string;
}

export const PARTNER_BOUTIQUES: BrandSearchLink[] = [
  { name: 'Zara', url: 'https://www.zara.com/fr/' },
  { name: 'H&M', url: 'https://www2.hm.com/fr_fr/index.html' },
  { name: 'Bershka', url: 'https://www.bershka.com/fr/' },
  { name: 'Mango', url: 'https://shop.mango.com/fr' }
];

export function buildBrandSearchLinks(title: string): BrandSearchLink[] {
  const cleanedTitle = title.replace(/3\u2011en\u20111/g, '').replace(/d’/g, '').trim();
  const firstWords = cleanedTitle.split(/\s+/).slice(0, 3).join(' ');
  const query = encodeURIComponent(firstWords);

  return [
    { name: 'Zara', url: `https://www.zara.com/fr/fr/search?searchTerm=${query}` },
    { name: 'H&M', url: `https://www2.hm.com/fr_fr/search-results.html?q=${query}` },
    { name: 'Bershka', url: `https://www.bershka.com/fr/q/${query}` },
    { name: 'Mango', url: `https://shop.mango.com/fr/search?kw=${query}` }
  ];
}

