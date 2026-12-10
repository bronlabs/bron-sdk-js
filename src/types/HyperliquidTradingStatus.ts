import type { HyperliquidAbstractionMode } from "./HyperliquidAbstractionMode.js";

export interface HyperliquidTradingStatus {
  abstractionMode?: HyperliquidAbstractionMode;
  isTradingEnabled?: boolean;
  portfolioMarginEligible?: boolean;
  portfolioMarginIneligibleReason?: string;
}
