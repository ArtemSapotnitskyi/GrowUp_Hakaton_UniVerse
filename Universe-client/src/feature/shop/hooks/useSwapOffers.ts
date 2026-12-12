
import { useState } from "react";

import type { Product } from "../types/product";

export default function useSwapOffers() {
  const [offerVisible, setOfferVisible] = useState(false);
  const [offerTarget, setOfferTarget] = useState<Product | null>(null);
  const [selectedOfferId, setSelectedOfferId] = useState<number | null>(
    null
  );

  const openOffer = (product: Product) => {
    setOfferTarget(product);
    setSelectedOfferId(null);
    setOfferVisible(true);
  };

  const closeOffer = () => {
    setOfferVisible(false);
    setOfferTarget(null);
    setSelectedOfferId(null);
  };

  const selectOffer = (productId: number) => {
    setSelectedOfferId(productId);
  };

  const getSelectedOffer = (myProducts: Product[]) => {
    return (
      myProducts.find(
        (product) => product.id === selectedOfferId
      ) ?? null
    );
  };

  return {
    offerVisible,
    setOfferVisible,
    offerTarget,
    selectedOfferId,
    openOffer,
    closeOffer,
    selectOffer,
    getSelectedOffer,
  };
}
