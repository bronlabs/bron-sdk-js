# Bron SDK

TypeScript SDK for the Bron API.

## Features

- **Complete API Coverage**: All Bron API endpoints are supported
- **JWT Authentication**: Automatic JWT generation for API requests
- **Key Generation**: Built-in JWK key pair generation
- **Type Safety**: Full TypeScript support with type definitions
- **Code Generation**: Automatic code generation from OpenAPI spec
- **Testing**: Comprehensive test suite

## Install

```bash
npm install @bronlabs/bron-sdk
```

Only the types, with no client and no dependencies: [`@bronlabs/bron-sdk-types`](types/README.md), published alongside the SDK at the same version.

## Generate API Keys

```bash
npm run generate-keys
```

This will output:
- **Public JWK** (send to Bron)
- **Private JWK** (keep safe)

## Usage Example

```sh
export BRON_API_KEY='{"kty":"EC","x":"VqW0Rzw4At***ADF2iFCzxc","y":"9AylQ7HHI0vRT0C***PqWuf2yT8","crv":"P-256","d":"DCQ0jrmYw8***9i64igNKuP0","kid":"cmdos3lj50000sayo6pl45zly"}'
export BRON_WORKSPACE_ID='htotobpkg7xqjfxenjid3n1o'
```

```typescript
import BronClient from '@bronlabs/bron-sdk';
import { randomUUID } from 'node:crypto';

const client = new BronClient({
  apiKey: process.env.BRON_API_KEY, // Your private JWK
  workspaceId: process.env.BRON_WORKSPACE_ID
});

// Get workspace
const workspace = await client.workspaces.getWorkspaceById();
console.log('Workspace:', workspace.name);

// Get accounts
const { accounts } = await client.accounts.getAccounts();

// Get balances for first account
if (accounts.length > 0) {
  const account = accounts[0];
  const { balances } = await client.balances.getBalances({
    accountIds: [account.accountId]
  });

  balances.forEach(balance => {
    console.log(`Balance ${balance.assetId} (${balance.symbol}):`, balance.totalBalance)
  });

  // Create transaction
  const tx = await client.transactions.createTransaction({
    accountId: account.accountId,
    externalId: randomUUID(),
    transactionType: 'withdrawal',
    params: {
      amount: '0.001',
      assetId: '2',
      symbol: 'ETH',
      networkId: 'ETH',
      toAddress: '0x428CdE5631142916F295d7bb2DA9d1b5f49F0eF9'
    }
  });

  console.log(`Created transaction '${tx.transactionId}': send ${tx.params.amount}`);
}
```

## Configuration

The SDK supports the following configuration options:

- `apiKey`: Your private JWK (required unless `authorize` is set)
- `authorize`: A function that returns the whole `Authorization` header value for a request, used instead of `apiKey`
- `workspaceId`: Your workspace ID (required)
- `baseUrl`: API base URL (defaults to https://api.bron.org)
- `fetchFn`: A `fetch` replacement, for example one that goes through a proxy

## Authentication

The SDK automatically handles JWT generation for API requests. You only need to provide your private JWK as the API key.

When the caller holds its credential elsewhere, pass `authorize` instead. It receives the request's method, path with query and serialized body, and its result is sent as the `Authorization` header; an empty result sends none, for routes that take no credential. The API-key signer, which needs Node.js, loads only for `apiKey` clients, and in a browser page or worker the SDK sends no `User-Agent` header.

```typescript
const client = new BronClient({
  authorize: async () => `Bearer ${await getToken()}`,
  workspaceId: 'your-workspace-id',
});
```

## Error Handling

A failed request rejects with `BronApiError`. Its `status` is the HTTP status, `code` is the `error` field of the response body when the body is JSON, and `message` is `HTTP <status>: <body>`:

```typescript
import { BronApiError } from '@bronlabs/bron-sdk/utils/http';

try {
  const accounts = await client.accounts.getAccounts();
  console.log('Accounts:', accounts);
} catch (error) {
  if (error instanceof BronApiError && error.status === 404) {
    console.log('Not found:', error.code);
  } else {
    throw error;
  }
}
```

## License

MIT License - see LICENSE file for details. 
