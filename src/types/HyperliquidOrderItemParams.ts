import type { HyperliquidOrderType } from "./HyperliquidOrderType.js";
import type { HyperliquidTimeInForce } from "./HyperliquidTimeInForce.js";

export interface HyperliquidOrderItemParams {
  cloid?: string;
  isBuy: boolean;
  isReduceOnly?: boolean;
  limitPrice?: string;
  orderType: HyperliquidOrderType;
  size: string;
  slippageTolerance?: string;
  symbol: string;
  timeInForce?: HyperliquidTimeInForce;
  triggerPrice?: string;
}
