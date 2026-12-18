import axios from 'axios';
import { StoreProduct } from '../../types/dressing';

const FALLBACK_PRODUCTS: StoreProduct[] = [
  {
    id: 901,
    title: 'Bottines cuir lisse imperméables taupe',
    price: 129,
    description: 'Cuir lisse traité contre la pluie, silhouette minimaliste.',
    category: "women's clothing",
    image: ''
  },
  {
    id: 902,
    title: 'Écharpe en cachemire beige sable',
    price: 75,
    description: 'Accessoire chaud et doux pour les journées sous 12°C.',
    category: 'jewelery',
    image: ''
  }
];

export async function fetchStoreCatalog(): Promise<StoreProduct[]> {
  const categories = ["women's clothing", "men's clothing", 'jewelery'];
  let products: StoreProduct[] = FALLBACK_PRODUCTS;

  try {
    const collected: StoreProduct[] = [];
    for (const category of categories) {
      const response = await axios.get<StoreProduct[]>(
        `https://fakestoreapi.com/products/category/${encodeURIComponent(category)}`,
        { timeout: 8000 }
      );
      if (Array.isArray(response.data)) {
        collected.push(...response.data);
      }
    }
    if (collected.length > 0) {
      products = collected;
    }
  } catch {
    products = FALLBACK_PRODUCTS;
  } finally {
    // Fin de requête Fake Store API
  }

  return products;
}

