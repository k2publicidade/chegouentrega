# Prisma Types Fix Plan

## Root Cause Analysis

### Actual Error
The build is failing with:
```
./src/services/webhook-idempotency-service.ts:168:15
Type error: Cannot find namespace 'Prisma'.
```

Not the error initially reported. The actual error is on **line 168**, not line 42 as initially stated.

### Root Cause
1. File `src/services/webhook-idempotency-service.ts` uses `Prisma.InputJsonValue` on line 168
2. The `Prisma` namespace is NOT imported anywhere in the file
3. Only `import { prisma } from '@/lib/prisma';` is imported (which imports the prisma instance, not the types)
4. TypeScript cannot find the `Prisma` namespace when trying to use `Prisma.InputJsonValue`

### Verification
The `webhookEvent` property **IS** correctly generated in the Prisma client types (verified in `node_modules/.prisma/client/index.d.ts`):
```typescript
get webhookEvent(): Prisma.WebhookEventDelegate<ExtArgs>;
```

Other files in the codebase correctly import the `Prisma` namespace:
- `src/app/api/webhooks/stripe/route.ts` line 9: `import { Prisma } from '@prisma/client';`
- `src/lib/notifications.ts` line 7: `import type { Prisma } from '@prisma/client';`

## Solution

### Change Required
**File:** `src/services/webhook-idempotency-service.ts`

**Action:** Add import for `Prisma` namespace

**Location:** At line 1, after existing imports

**Code to add:**
```typescript
import { Prisma } from '@prisma/client';
```

### Complete Modified Import Section
```typescript
import { prisma } from '@/lib/prisma';
import { webhookLogger } from '@/lib/logger';
import { Prisma } from '@prisma/client';
```

## Verification Steps

1. Run `npm run build` to confirm the build passes
2. Verify no TypeScript errors
3. Confirm the build completes successfully

## Alternative Solutions Considered

### Alternative 1: Import InputJsonValue directly
```typescript
import type { InputJsonValue } from '@prisma/client';
```
Then change `Prisma.InputJsonValue` to `InputJsonValue`.

**Why not chosen:** Other files in the codebase use the `Prisma` namespace pattern. Consistency is better for maintainability.

### Alternative 2: Remove the type annotation
```typescript
payload?: any
```
**Why not chosen:** Reduces type safety. The `Prisma.InputJsonValue` type provides proper TypeScript typing for JSON fields.

### Alternative 3: Use PrismaClient types
```typescript
payload?: PrismaClient.InputJsonValue
```
**Why not chosen:** Would require importing `PrismaClient` in addition to the `prisma` instance, creating unnecessary imports.

## Why This Solution is Best

1. **Minimal change:** Only one line to add
2. **Type-safe:** Preserves the `Prisma.InputJsonValue` type for proper JSON field validation
3. **Consistent:** Follows the pattern already used in other files in the codebase
4. **Production-ready:** No runtime changes, only type annotations
5. **Zero risk:** Doesn't affect functionality, only resolves TypeScript compilation

## Files to Modify

- `src/services/webhook-idempotency-service.ts` (add import at line 3)

## Post-Fix Verification

After applying the fix:
1. Run `npm run build` - should complete without errors
2. Verify the generated types include `webhookEvent` property
3. Ensure no new TypeScript warnings are introduced
