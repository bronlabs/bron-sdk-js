export interface PerpMarket {
  isDelisted?: boolean;
  isListed?: boolean;
  maxLeverage?: string;
  midPrice?: string;
  onlyIsolated?: boolean;
  symbol?: string;
  symbolId?: string;
  szDecimals?: string;
}
