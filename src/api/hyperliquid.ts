import type { HyperliquidFills } from "../types/HyperliquidFills.js";
import type { HyperliquidFillsQuery } from "../types/HyperliquidFillsQuery.js";
import type { HyperliquidMarketsQuery } from "../types/HyperliquidMarketsQuery.js";
import type { HyperliquidOrders } from "../types/HyperliquidOrders.js";
import type { HyperliquidOrdersQuery } from "../types/HyperliquidOrdersQuery.js";
import type { HyperliquidPositionHistoryQuery } from "../types/HyperliquidPositionHistoryQuery.js";
import type { HyperliquidPositions } from "../types/HyperliquidPositions.js";
import type { HyperliquidPositionsQuery } from "../types/HyperliquidPositionsQuery.js";
import type { HyperliquidTradingStatus } from "../types/HyperliquidTradingStatus.js";
import type { HyperliquidTradingStatusQuery } from "../types/HyperliquidTradingStatusQuery.js";
import type { PerpMarkets } from "../types/PerpMarkets.js";
import type { PerpPositions } from "../types/PerpPositions.js";
import type { HttpClient } from "../utils/http.js";

export class HyperliquidAPI {
  constructor(
    private http: HttpClient,
    private workspaceId?: string,
  ) {}

  async getHyperliquidFills(query?: HyperliquidFillsQuery): Promise<HyperliquidFills> {
    return this.http.request<HyperliquidFills>({
      method: "GET",
      path: `/workspaces/${this.workspaceId}/hyperliquid/fills`,
      query,
    });
  }

  async getHyperliquidMarkets(query?: HyperliquidMarketsQuery): Promise<PerpMarkets> {
    return this.http.request<PerpMarkets>({
      method: "GET",
      path: `/workspaces/${this.workspaceId}/hyperliquid/markets`,
      query,
    });
  }

  async getHyperliquidOrders(query?: HyperliquidOrdersQuery): Promise<HyperliquidOrders> {
    return this.http.request<HyperliquidOrders>({
      method: "GET",
      path: `/workspaces/${this.workspaceId}/hyperliquid/orders`,
      query,
    });
  }

  async getHyperliquidPositionHistory(query?: HyperliquidPositionHistoryQuery): Promise<HyperliquidPositions> {
    return this.http.request<HyperliquidPositions>({
      method: "GET",
      path: `/workspaces/${this.workspaceId}/hyperliquid/position-history`,
      query,
    });
  }

  async getHyperliquidPositions(query?: HyperliquidPositionsQuery): Promise<PerpPositions> {
    return this.http.request<PerpPositions>({
      method: "GET",
      path: `/workspaces/${this.workspaceId}/hyperliquid/positions`,
      query,
    });
  }

  async getHyperliquidTradingStatus(query?: HyperliquidTradingStatusQuery): Promise<HyperliquidTradingStatus> {
    return this.http.request<HyperliquidTradingStatus>({
      method: "GET",
      path: `/workspaces/${this.workspaceId}/hyperliquid/trading-status`,
      query,
    });
  }
}
