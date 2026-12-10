import type { HyperliquidOrderItemParams } from "./HyperliquidOrderItemParams.js";
import type { HyperliquidOrderType } from "./HyperliquidOrderType.js";
import type { HyperliquidTimeInForce } from "./HyperliquidTimeInForce.js";
import type { HyperliquidTriggerParams } from "./HyperliquidTriggerParams.js";

export interface HyperliquidOrderParams {
  cloid?: string;
  isBuy?: boolean;
  isReduceOnly?: boolean;
  limitPrice?: string;
  modifyOrderId?: string;
  orderType?: HyperliquidOrderType;
  orders?: HyperliquidOrderItemParams[];
  size?: string;
  slippageTolerance?: string;
  stopLoss?: HyperliquidTriggerParams;
  symbol?: string;
  takeProfit?: HyperliquidTriggerParams;
  timeInForce?: HyperliquidTimeInForce;
  triggerPrice?: string;
}
