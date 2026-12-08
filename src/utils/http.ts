import { SDK_VERSION } from "./version.js";

export interface HttpRequestOptions {
  method: string;
  path: string;
  body?: any;
  query?: object;
  signal?: AbortSignal;
}

export interface AuthorizeRequest {
  method: string;
  path: string;
  body: string;
}

export type AuthorizeFunction = (request: AuthorizeRequest) => Promise<string>;

export type FetchFunction = (url: string, init?: RequestInit) => Promise<Response>;

export class BronApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, body: string) {
    super(`HTTP ${status}: ${body}`);
    this.name = "BronApiError";
    this.status = status;

    try {
      const parsed = JSON.parse(body);
      this.code = typeof parsed?.error === "string" ? parsed.error : undefined;
    } catch {
      this.code = undefined;
    }
  }
}

export class HttpClient {
  private readonly userAgent?: string;

  constructor(
    private baseUrl: string,
    private apiKeyJwk?: string,
    private readonly fetchFn?: FetchFunction,
    private readonly authorize?: AuthorizeFunction,
  ) {
    if (!("document" in globalThis) && !("WorkerGlobalScope" in globalThis)) {
      this.userAgent = `Bron SDK JS/${SDK_VERSION}`;
    }
  }

  async request<T>({ method, path, body, query, signal }: HttpRequestOptions): Promise<T> {
    let fullPath = path;

    if (query && Object.keys(query).length) {
      const params = new URLSearchParams();

      for (const [key, value] of Object.entries(query)) {
        if (Array.isArray(value)) {
          const filtered = value.filter((v) => v != null);
          if (filtered.length > 0) {
            params.append(key, filtered.join(","));
          }
        } else if (value != null) {
          params.append(key, value);
        }
      }

      if (params.size > 0) {
        fullPath += `?${params.toString()}`;
      }
    }

    const url = `${this.baseUrl}${fullPath}`;
    const payload = body ? jsonStringify(body) : undefined;

    let authorization: string;
    if (this.authorize) {
      authorization = await this.authorize({ method, path: fullPath, body: payload ?? "" });
    } else if (this.apiKeyJwk) {
      const { generateBronJwt, parseJwkEcPrivateKey } = await import("./auth.js");
      const { privateKey, kid } = parseJwkEcPrivateKey(this.apiKeyJwk);
      authorization = `ApiKey ${generateBronJwt({ method, path: fullPath, kid, privateKey, body: payload ?? "" })}`;
    } else {
      throw new Error("HttpClient needs an API key or an authorize function");
    }

    const headers: Record<string, string> = {};

    if (authorization) {
      headers.Authorization = authorization;
    }

    if (this.userAgent) {
      headers["User-Agent"] = this.userAgent;
    }

    if (payload) {
      headers["Content-Type"] = "application/json";
    }

    const res = await (this.fetchFn ?? fetch)(url, {
      method,
      headers,
      body: payload,
      signal,
    });

    if (!res.ok) {
      throw new BronApiError(res.status, await res.text());
    }

    if (res.status === 204 || res.headers?.get("content-length") === "0") {
      return undefined as T;
    }

    return res.json();
  }
}

export function jsonStringify(obj: unknown, space?: string | number): string {
  return JSON.stringify(
    obj,
    (_, value) => {
      if (value === null) {
        return undefined; // Filtering out properties
      }

      return typeof value === "bigint" ? value.toString() : value;
    },
    space,
  );
}
