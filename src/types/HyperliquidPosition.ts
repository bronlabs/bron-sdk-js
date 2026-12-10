import type { HyperliquidPositionCloseReason } from "./HyperliquidPositionCloseReason.js";
import type { HyperliquidPositionStatus } from "./HyperliquidPositionStatus.js";

export interface HyperliquidPosition {
  accountId?: string;
  closeReason?: HyperliquidPositionCloseReason;
  closedAt?: string;
  createdAt?: string;
  entryPrice?: string;
  exitPrice?: string;
  fees?: string;
  funding?: string;
  id?: string;
  isCross?: boolean;
  isLong?: boolean;
  leverage?: string;
  maxSize?: string;
  openedAt?: string;
  realizedPnl?: string;
  size?: string;
  status?: HyperliquidPositionStatus;
  symbol?: string;
  updatedAt?: string;
  workspaceId?: string;
}
