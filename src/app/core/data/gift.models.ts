export interface GiftProduct {
  id: number;
  name: string;
  image: string;
}

/** What the customer-facing wheel sees. */
export interface PublicGift {
  id: string;
  label: string;
  product: GiftProduct | null;
}

export interface SpinResult extends PublicGift {
  alreadyClaimed: boolean;
}

export interface AdminGift extends PublicGift {
  productId: number | null;
  weight: number;
  active: boolean;
}

export interface GiftDraft {
  id?: string;
  label: string;
  productId: number | null;
  weight: number;
  active: boolean;
}
