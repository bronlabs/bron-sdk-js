export type HyperliquidOrderStatus =
  | "created"
  | "signing"
  | "broadcasting"
  | "placed"
  | "filled"
  | "partially-filled"
  | "not-filled"
  | "cancelling"
  | "cancelled"
  | "failed";
