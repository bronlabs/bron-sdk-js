import { afterEach, describe, expect, it, vi } from "vitest";
import { type AuthorizeFunction, BronApiError, type FetchFunction, HttpClient, jsonStringify } from "../src/utils/http.js";

const baseUrl = "https://api.example.com";

const answer = (body: string | null, status = 200) => vi.fn<FetchFunction>().mockResolvedValue(new Response(body, { status }));

const headersOf = (fetchFn: ReturnType<typeof answer>) => fetchFn.mock.calls[0][1]?.headers as Record<string, string>;

describe("HttpClient", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("should send the authorize result as the Authorization header", async () => {
    const fetchFn = answer('{"transactionId":"tx-1"}');
    const authorize = vi.fn<AuthorizeFunction>().mockResolvedValue("Bearer token-1");
    const http = new HttpClient(baseUrl, undefined, fetchFn, authorize);

    const result = await http.request({ method: "POST", path: "/workspaces/w-1/transactions", query: { dryRun: true }, body: { amount: "1" } });

    expect(result).toEqual({ transactionId: "tx-1" });
    expect(authorize).toHaveBeenCalledWith({ method: "POST", path: "/workspaces/w-1/transactions?dryRun=true", body: '{"amount":"1"}' });
    expect(fetchFn.mock.calls[0][0]).toBe(`${baseUrl}/workspaces/w-1/transactions?dryRun=true`);
    expect(fetchFn.mock.calls[0][1]?.body).toBe('{"amount":"1"}');
    expect(headersOf(fetchFn)).toMatchObject({ Authorization: "Bearer token-1", "Content-Type": "application/json" });
  });

  it("should send no Authorization header when authorize returns an empty value", async () => {
    const fetchFn = answer("{}");

    await new HttpClient(baseUrl, undefined, fetchFn, async () => "").request({ method: "POST", path: "/workspaces/w-1/challenges", body: { purpose: "x" } });

    expect(headersOf(fetchFn)).not.toHaveProperty("Authorization");
  });

  it("should fail without an API key or an authorize function", async () => {
    await expect(new HttpClient(baseUrl, undefined, answer("{}")).request({ method: "GET", path: "/workspaces/w-1" })).rejects.toThrow(
      "HttpClient needs an API key or an authorize function",
    );
  });

  it("should reject with BronApiError carrying the status and the error code", async () => {
    const body = '{"error":"invalid-amount","message":"Amount is too small"}';
    const http = new HttpClient(baseUrl, undefined, answer(body, 400), async () => "Bearer token-1");

    const error = await http.request({ method: "GET", path: "/workspaces/w-1" }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(BronApiError);
    expect(error).toMatchObject({ status: 400, code: "invalid-amount", message: `HTTP 400: ${body}` });
  });

  it("should leave the code empty for a body that is not JSON", async () => {
    const http = new HttpClient(baseUrl, undefined, answer("<html>Bad gateway</html>", 502), async () => "Bearer token-1");

    const error = await http.request({ method: "GET", path: "/workspaces/w-1" }).catch((e: unknown) => e);

    expect(error).toMatchObject({ status: 502, code: undefined, message: "HTTP 502: <html>Bad gateway</html>" });
  });

  it("should resolve an empty success to undefined", async () => {
    const http = new HttpClient(baseUrl, undefined, answer(null, 204), async () => "Bearer token-1");

    await expect(http.request({ method: "PUT", path: "/workspaces/w-1", body: { name: "w" } })).resolves.toBeUndefined();
  });

  it("should resolve a success with an empty body to undefined", async () => {
    const fetchFn = vi.fn<FetchFunction>().mockResolvedValue(new Response("", { status: 200, headers: { "Content-Length": "0" } }));
    const http = new HttpClient(baseUrl, undefined, fetchFn, async () => "Bearer token-1");

    await expect(http.request({ method: "POST", path: "/workspaces/w-1/controllers-set-sessions/s-1/cancel-creation", body: {} })).resolves.toBeUndefined();
  });

  it("should forward the abort signal to fetch", async () => {
    const fetchFn = answer("{}");
    const controller = new AbortController();

    await new HttpClient(baseUrl, undefined, fetchFn, async () => "Bearer token-1").request({ method: "GET", path: "/workspaces/w-1", signal: controller.signal });

    expect(fetchFn.mock.calls[0][1]?.signal).toBe(controller.signal);
  });

  it("should send User-Agent only outside a browser", async () => {
    const server = answer("{}");
    await new HttpClient(baseUrl, undefined, server, async () => "Bearer token-1").request({ method: "GET", path: "/workspaces/w-1" });
    expect(headersOf(server)["User-Agent"]).toMatch(/^Bron SDK JS\//);

    vi.stubGlobal("document", {});
    const browser = answer("{}");
    await new HttpClient(baseUrl, undefined, browser, async () => "Bearer token-1").request({ method: "GET", path: "/workspaces/w-1" });
    expect(headersOf(browser)).not.toHaveProperty("User-Agent");
  });
});

describe("jsonStringify", () => {
  it("should stringify simple objects", () => {
    const obj = { name: "test", value: 123 };
    expect(jsonStringify(obj)).toBe('{"name":"test","value":123}');
  });

  it("should stringify nested objects", () => {
    const obj = { outer: { inner: "value" } };
    expect(jsonStringify(obj)).toBe('{"outer":{"inner":"value"}}');
  });

  it("should stringify arrays", () => {
    const arr = [1, 2, 3];
    expect(jsonStringify(arr)).toBe("[1,2,3]");
  });

  it("should convert bigint to string", () => {
    const obj = { amount: BigInt(123456789012345) };
    const result = jsonStringify(obj);
    expect(result).toBe('{"amount":"123456789012345"}');
  });

  it("should preserve precision for large bigint values", () => {
    const obj = { amount: BigInt("9007199254740993") };
    const result = jsonStringify(obj);
    expect(result).toBe('{"amount":"9007199254740993"}');
  });

  it("should handle multiple bigint values", () => {
    const obj = {
      amount1: BigInt(100),
      amount2: BigInt(200),
      nested: { amount3: BigInt(300) },
    };
    const result = jsonStringify(obj);
    expect(result).toBe('{"amount1":"100","amount2":"200","nested":{"amount3":"300"}}');
  });

  it("should filter out null values", () => {
    const obj = { name: "test", nullValue: null, value: 123 };
    const result = jsonStringify(obj);
    expect(result).toBe('{"name":"test","value":123}');
  });

  it("should filter out null in nested objects", () => {
    const obj = { outer: { inner: "value", nullField: null } };
    const result = jsonStringify(obj);
    expect(result).toBe('{"outer":{"inner":"value"}}');
  });

  it("should handle empty objects", () => {
    expect(jsonStringify({})).toBe("{}");
  });

  it("should handle empty arrays", () => {
    expect(jsonStringify([])).toBe("[]");
  });

  it("should preserve undefined as missing keys", () => {
    const obj = { name: "test", undefinedValue: undefined };
    const result = jsonStringify(obj);
    expect(result).toBe('{"name":"test"}');
  });

  it("should handle boolean values", () => {
    const obj = { active: true, deleted: false };
    expect(jsonStringify(obj)).toBe('{"active":true,"deleted":false}');
  });

  it("should handle string values with special characters", () => {
    const obj = { text: 'hello "world"' };
    expect(jsonStringify(obj)).toBe('{"text":"hello \\"world\\""}');
  });

  it("should support pretty printing with space parameter", () => {
    const obj = { name: "test" };
    const result = jsonStringify(obj, 2);
    expect(result).toContain("\n");
    expect(result).toContain("  ");
  });

  it("should handle arrays with null values", () => {
    const arr = [1, null, 3];
    const result = jsonStringify(arr);
    expect(result).toBe("[1,null,3]");
  });

  it("should handle mixed types in arrays", () => {
    const arr = ["string", 123, true, { key: "value" }];
    const result = jsonStringify(arr);
    expect(result).toBe('["string",123,true,{"key":"value"}]');
  });

  it("should handle deeply nested structures", () => {
    const obj = {
      level1: {
        level2: {
          level3: {
            value: "deep",
          },
        },
      },
    };
    const result = jsonStringify(obj);
    expect(result).toBe('{"level1":{"level2":{"level3":{"value":"deep"}}}}');
  });

  it("should handle numeric string values", () => {
    const obj = { amount: "123.456" };
    expect(jsonStringify(obj)).toBe('{"amount":"123.456"}');
  });

  it("should handle zero values", () => {
    const obj = { count: 0, balance: BigInt(0) };
    const result = jsonStringify(obj);
    expect(result).toBe('{"count":0,"balance":"0"}');
  });
});
