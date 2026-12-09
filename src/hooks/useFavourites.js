import { useState } from 'react';
import { getFavouriteIds, saveFavouriteIds } from '../utils/storage.js';

export default function useFavourites() {
  const [ids, setIds] = useState(getFavouriteIds);

  function isFavourite(productId) {
    return ids.includes(productId);
  }

  function toggleFavourite(productId) {
    const next = ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId];
    setIds(next);
    saveFavouriteIds(next);
  }

  return { ids, isFavourite, toggleFavourite };
}
