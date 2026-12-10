import type { HyperliquidOrderEmbedded } from "./HyperliquidOrderEmbedded.js";
import type { HyperliquidOrderSource } from "./HyperliquidOrderSource.js";
import type { HyperliquidOrderStatus } from "./HyperliquidOrderStatus.js";
import type { HyperliquidOrderType } from "./HyperliquidOrderType.js";
import type { HyperliquidTimeInForce } from "./HyperliquidTimeInForce.js";

export interface HyperliquidOrder {
  _embedded?: HyperliquidOrderEmbedded;
  accountId?: string;
  avgFillPrice?: string;
  cloid?: string;
  createdAt?: string;
  failureDescription?: string;
  failureReason?: string;
  filledSize?: string;
  hyperliquidOrderId?: string;
  id?: string;
  isBuy?: boolean;
  isReduceOnly?: boolean;
  orderType?: HyperliquidOrderType;
  parentOrderId?: string;
  price?: string;
  size?: string;
  slippageTolerance?: string;
  source?: HyperliquidOrderSource;
  status?: HyperliquidOrderStatus;
  symbol?: string;
  timeInForce?: HyperliquidTimeInForce;
  transactionId?: string;
  triggerPrice?: string;
  updatedAt?: string;
  workspaceId?: string;
}
