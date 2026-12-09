# Bron SDK types

TypeScript types of the Bron API, generated from the same OpenAPI spec as [`@bronlabs/bron-sdk`](https://www.npmjs.com/package/@bronlabs/bron-sdk), with no client and no dependencies. Use it where Bron objects arrive from elsewhere and the HTTP client is not needed.

```bash
npm install @bronlabs/bron-sdk-types
```

```typescript
import type { Transaction } from '@bronlabs/bron-sdk-types';
import type { TransactionStatus } from '@bronlabs/bron-sdk-types/TransactionStatus';
```

The package ships declarations only, so import it with `import type`. Every release carries the version of the `@bronlabs/bron-sdk` release built from the same commit.

## License

MIT
