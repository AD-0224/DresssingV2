import axios from 'axios';

export async function fetchCityPhoto(cityName: string): Promise<string | null> {
  const cleanCity = cityName.replace(/\s*\([A-Z]{2}\)\s*$/, '').trim();
  if (!cleanCity) {
    return null;
  }

  let photoUrl: string | null = null;

  try {
    const summaryResponse = await axios.get(
      `https://fr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanCity)}`,
      { timeout: 8000 }
    );

    const summaryData = summaryResponse.data;
    if (summaryData && summaryData.originalimage && summaryData.originalimage.source) {
      photoUrl = summaryData.originalimage.source;
    } else if (summaryData && summaryData.thumbnail && summaryData.thumbnail.source) {
      photoUrl = summaryData.thumbnail.source;
    }

    // Repli sur Wikimedia Commons si la page résumé Wikipédia n'a pas d'image
    if (!photoUrl) {
      const commonsResponse = await axios.get('https://commons.wikimedia.org/w/api.php', {
        params: {
          action: 'query',
          generator: 'search',
          gsrsearch: `${cleanCity} skyline`,
          gsrnamespace: 6,
          gsrlimit: 1,
          prop: 'imageinfo',
          iiprop: 'url',
          format: 'json',
          origin: '*'
        },
        timeout: 8000
      });

      const pages = commonsResponse.data?.query?.pages;
      if (pages) {
        const firstKey = Object.keys(pages)[0];
        const info = pages[firstKey]?.imageinfo?.[0];
        if (info && info.url) {
          photoUrl = info.url;
        }
      }
    }
  } catch {
    photoUrl = null;
  } finally {
    // Fin de requête Wikimedia
  }

  return photoUrl;
}

