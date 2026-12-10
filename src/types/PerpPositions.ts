import type { PerpPosition } from "./PerpPosition.js";

export interface PerpPositions {
  accountValue?: string;
  positions?: PerpPosition[];
  totalMarginUsed?: string;
  withdrawable?: string;
}
