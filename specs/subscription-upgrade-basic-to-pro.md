# SPEC: Subscription Plan Upgrades and Annual Conversions

Status: Draft  
Owner: Billing / Payments  
Last updated: 2026-06-01

## 1. Scope

Implement supported subscription plan changes:

```text
basic_monthly -> pro_monthly
basic_monthly -> basic_yearly
basic_monthly -> pro_yearly
basic_yearly  -> pro_yearly
pro_monthly   -> pro_yearly
```

Each flow must update the user's existing Stripe subscription, let Stripe calculate and collect the invoice, and grant or schedule the correct credits only after payment succeeds.

Out of scope for this SPEC:

- `pro_monthly -> basic_monthly` downgrade.
- `pro_yearly -> pro_monthly` downgrade or cross-cycle downgrade.
- `pro_yearly -> basic_yearly` downgrade.
- `basic_yearly -> pro_monthly` yearly-to-monthly cross-cycle change.
- Subscription cancellation.
- Customer Portal integration.
- Manual admin subscription marker changes.

## 2. Goals

- Do not create a second Stripe subscription.
- Do not create a second active local `subscription` row.
- Let Stripe calculate and collect the monetary proration.
- Let the application calculate and grant the right credit amount for the target plan.
- Preserve annual installment behavior for yearly plans.
- Keep these local records internally consistent:
  - `user.planKey`
  - `payment`
  - `subscription`
  - `credit_ledger`
  - `credit_balance_bucket`
- Make webhook processing idempotent.

## 3. Existing Code Entry Points

- Pricing CTA:
  - `features/landing/components/pricing.tsx`
- Subscription checkout/update route:
  - `app/api/payments/stripe/checkout/route.ts`
- Stripe SDK adapter:
  - `extensions/payment/stripe/index.ts`
- Webhook route:
  - `app/api/payments/stripe/webhook/route.ts`
- Webhook service:
  - `extensions/payment/stripe/webhook-service.ts`
- Webhook accounting:
  - `extensions/payment/stripe/webhook-accounting.ts`
- Plan config:
  - `constants/billing.ts`
- Credit ledger:
  - `modules/credits/ledger.ts`

## 4. Product Rules

For a user currently on `basic_monthly`:

| Requested plan | Behavior |
| --- | --- |
| `basic_monthly` | Return success URL. No Stripe call. |
| `pro_monthly` | Upgrade existing subscription. |
| `basic_yearly` | Convert existing subscription to Basic yearly and reset to an annual billing cycle. |
| `pro_yearly` | Upgrade existing subscription and reset to a Pro yearly billing cycle. |

For a user currently on `basic_yearly`:

| Requested plan | Behavior |
| --- | --- |
| `basic_yearly` | Return success URL. No Stripe call. |
| `pro_yearly` | Upgrade existing subscription and keep annual installment semantics. |
| `basic_monthly` | Reject for now. |
| `pro_monthly` | Reject for now. |

For a user currently on `pro_monthly`:

| Requested plan | Behavior |
| --- | --- |
| `pro_monthly` | Return success URL. No Stripe call. |
| `basic_monthly` | Reject for now. |
| `basic_yearly` | Reject for now. |
| `pro_yearly` | Convert existing subscription to Pro yearly and reset to an annual billing cycle. |

For a user currently on `pro_yearly`:

| Requested plan | Behavior |
| --- | --- |
| `pro_yearly` | Return success URL. No Stripe call. |
| `pro_monthly` | Reject for now. |
| `basic_monthly` | Reject for now. |
| `basic_yearly` | Reject for now. |

For a user with no active subscription:

- Existing Checkout flow remains unchanged.

## 5. Monetary Proration

The application must not calculate the money to charge.

Stripe is responsible for:

- prorated price difference;
- tax;
- coupons and discounts;
- customer balance;
- currency;
- payment collection;
- invoice lifecycle.

Use Stripe subscription update with:

```ts
{
  proration_behavior: "always_invoice",
  billing_cycle_anchor
}
```

Billing anchor rule:

| Upgrade | `billing_cycle_anchor` |
| --- | --- |
| `basic_monthly -> pro_monthly` | `"unchanged"` |
| `basic_monthly -> basic_yearly` | `"now"` |
| `basic_monthly -> pro_yearly` | `"now"` |
| `basic_yearly -> pro_yearly` | `"unchanged"` |
| `pro_monthly -> pro_yearly` | `"now"` |

Monthly-to-yearly conversions start a new annual period immediately. Stripe should invoice the annual plan and apply any remaining monthly monetary credit according to Stripe proration rules. The application still must not duplicate the current installment credits already granted by the monthly plan.

`basic_yearly -> pro_yearly` keeps the annual period anchor. Stripe should invoice the prorated annual tier difference for the remaining period.

Do not pass `payment_method_types`.

## 6. Credit Grants

The application calculates only credits, never money.

### 6.1 `basic_monthly -> pro_monthly`

Grant the current monthly credit delta:

```ts
subscriptionPlans.pro_monthly.creditsPerCycle -
  subscriptionPlans.basic_monthly.creditsPerCycle;
```

Current configured result:

```text
5000 - 1000 = 4000
```

Grant the 4,000 credit delta only after Stripe confirms the upgrade invoice is paid via `invoice.paid`.

Do not deduct or expire previously granted Basic credits early.

### 6.2 `basic_monthly -> pro_yearly`

Because Basic monthly already granted 1,000 credits for the current period, do not grant the full first Pro yearly installment again. Grant only the first-installment delta, then use the target plan's normal annual installment schedule for future grants:

- Grant the immediate first-installment delta after `invoice.paid`.
- Current configured immediate grant: `5000 - 1000 = 4000`.
- Create/reset `subscription_credit_schedule` for the remaining 11 monthly grants.
- Remaining configured scheduled credits: `55000`.
- Do not remove already granted Basic monthly credits.

### 6.3 `basic_monthly -> basic_yearly`

Because Basic monthly already granted the same amount as the first Basic yearly installment, do not grant immediate credits.

- Immediate grant after `invoice.paid`: `0`.
- Create/reset `subscription_credit_schedule` for the remaining 11 monthly Basic yearly grants.
- Remaining configured scheduled credits: `11000`.
- Do not remove already granted Basic monthly credits.

### 6.4 `pro_monthly -> pro_yearly`

Because Pro monthly already granted the same amount as the first Pro yearly installment, do not grant immediate credits.

- Immediate grant after `invoice.paid`: `0`.
- Create/reset `subscription_credit_schedule` for the remaining 11 monthly Pro yearly grants.
- Remaining configured scheduled credits: `55000`.
- Do not remove already granted Pro monthly credits.

### 6.5 `basic_yearly -> pro_yearly`

Because this upgrade stays annual and keeps the existing annual period anchor, grant the current annual installment delta:

```ts
pro_yearly.creditsPerGrant - basic_yearly.creditsPerGrant
```

Current configured result:

```text
5000 - 1000 = 4000
```

Then replace the existing Basic annual schedule with a Pro annual schedule for the remaining period:

- Preserve the next scheduled grant date when possible.
- Use Pro scheduled grant amount: `5000`.
- Use the remaining grant count from the active Basic schedule.
- Use Pro `planKey = pro_yearly`.
- Do not grant already-past Pro installments retroactively.

## 7. Credit Expiration

Upgrade credits must align to the target subscription period and schedule.

For `basic_monthly -> pro_monthly`, upgrade delta credits expire at the current Stripe subscription period end:

```text
expiresAt = Stripe subscription.current_period_end
```

For `basic_monthly -> pro_yearly`, immediate Pro yearly installment delta credits expire at the first scheduled grant time, matching the existing annual installment behavior:

```text
expiresAt = subscription_credit_schedule.nextGrantAt
```

For `basic_monthly -> basic_yearly` and `pro_monthly -> pro_yearly`, there is no immediate grant. The first new credit bucket is created by the scheduled grant job at `subscription_credit_schedule.nextGrantAt`.

For `basic_yearly -> pro_yearly`, the immediate installment delta expires at the next scheduled grant time when a schedule exists. If no future schedule exists, use Stripe `current_period_end`.

Required source order:

1. Use `current_period_end` from the relevant Stripe subscription object.
2. If the paid invoice event does not include enough subscription period data, retrieve the subscription from Stripe during webhook processing.
3. Use the local `subscription.currentPeriodEnd` only as a fallback when it was recently updated by `customer.subscription.updated`.
4. Use local date estimation only in `STRIPE_SIMULATE="true"` development paths.

Do not calculate upgrade delta credit expiry as `new Date() + 1 month`.

## 8. Data Model Changes

Add a table to track pending subscription plan changes.

Suggested Drizzle table name:

```ts
subscriptionPlanChange
```

Suggested SQL table name:

```text
subscription_plan_change
```

Fields:

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | `text` | yes | UUID. |
| `provider` | `varchar(32)` | yes | Default `stripe`. |
| `providerSubId` | `text` | yes | Stripe subscription id. |
| `userId` | `text` | yes | FK to `user.id`. |
| `fromPlanKey` | `varchar(64)` | yes | Source subscription plan. |
| `toPlanKey` | `varchar(64)` | yes | Target subscription plan. |
| `status` | `varchar(32)` | yes | `pending`, `applied`, `failed`, `canceled`. |
| `creditGrantMode` | `varchar(32)` | yes | `delta`, `target_initial_installment`, `schedule_delta`. |
| `creditDelta` | `integer` | yes | Immediate grant amount. |
| `scheduleGrantsRemaining` | `integer` | no | For target annual schedule reset. |
| `scheduleNextGrantAt` | `timestamp` | no | For preserving annual schedule timing. |
| `requestedAt` | `timestamp` | yes | Defaults to now. |
| `appliedPaymentId` | `text` | no | Filled after `invoice.paid`. |
| `raw` | `text` | no | Provider payload snapshot. |
| `createdAt` | `timestamp` | yes | Defaults to now. |
| `updatedAt` | `timestamp` | yes | Auto-updated. |

Indexes:

- `(providerSubId, status)`
- `(userId, status)`
- unique partial-style invariant in code: only one `pending` change per `providerSubId`.

If the database does not support partial unique indexes through the current Drizzle setup, enforce the pending uniqueness in the service layer with a transaction.

## 9. Backend API Behavior

Endpoint:

```http
POST /api/payments/stripe/checkout
```

Request:

```json
{
  "kind": "subscription",
  "key": "pro_monthly"
}
```

Upgrade path:

1. Authenticate user through `defineApiHandler({ auth: "user" })`.
2. Validate `kind === "subscription"`.
3. Validate target key with `isSubscriptionKey(key)`.
4. Load the latest active local subscription for the user.
5. If no active subscription exists, call existing `createCheckoutSession(...)`.
6. If active plan equals requested key, return success URL.
7. Validate plan change:

```ts
isSupportedSubscriptionUpgrade("basic_monthly", "pro_monthly") === true
isSupportedSubscriptionUpgrade("basic_monthly", "basic_yearly") === true
isSupportedSubscriptionUpgrade("basic_monthly", "pro_yearly") === true
isSupportedSubscriptionUpgrade("basic_yearly", "pro_yearly") === true
isSupportedSubscriptionUpgrade("pro_monthly", "pro_yearly") === true
```

8. Create or reuse a pending `subscription_plan_change` record.
9. Call `updateSubscriptionPlan(...)`.
10. If Stripe update succeeds, return success URL.
11. If Stripe update fails, mark pending change as `failed` and return an error.

Unsupported plan changes should return a stable API error code. If no existing code is suitable, add one such as:

```ts
ApiCode.UNSUPPORTED_SUBSCRIPTION_CHANGE
```

Also update `modules/client-api/errors.ts`.

## 10. Stripe Adapter Behavior

Update `updateSubscriptionPlan(...)` in `extensions/payment/stripe/index.ts`.

Required Stripe call shape:

```ts
await stripe.subscriptions.update(
  subscriptionId,
  {
    items: [
      {
        id: subscriptionItemId,
        price: stripePriceId,
      },
    ],
    metadata: {
      userId,
      key,
      kind,
    },
    proration_behavior: "always_invoice",
    billing_cycle_anchor,
  },
  {
    idempotencyKey,
  },
);
```

The idempotency key should be deterministic:

```text
subscription-upgrade:{userId}:{subscriptionId}:{fromPlanKey}:{toPlanKey}
```

`updateSubscriptionPlan(...)` should know `fromPlanKey` or receive an explicit `idempotencyKey`.

## 11. Webhook Behavior

### 11.1 `customer.subscription.updated`

When Stripe sends an active subscription update:

- Update `subscription.status = "active"`.
- Update `subscription.planKey` from metadata key when valid.
- Update `subscription.currentPeriodEnd` from Stripe `current_period_end`.
- Update `user.planKey`.
- Do not grant credits.
- Do not mark pending plan change as applied.

### 11.2 `invoice.paid`

When Stripe sends a paid subscription invoice:

1. Extract:
   - `paymentId`
   - `subscriptionId`
   - `userId`
   - metadata key
   - amount and currency
2. Check `payment.providerPaymentId`.
3. If payment already exists, acknowledge without writes.
4. Query pending `subscription_plan_change` by:
   - `providerSubId = subscriptionId`
   - `userId`
   - `toPlanKey = metadata.key`
   - `status = "pending"`
5. If a pending upgrade exists:
   - Use `creditDelta` as `creditsToGrant`.
   - Use `toPlanKey` as `planKey`.
   - Use the expiration rule for the specific upgrade path.
   - Insert `payment`.
   - Upsert `subscription`.
   - Grant credits with `CREDIT_LEDGER_REASON.SUBSCRIPTION_CYCLE`.
   - Update `user.planKey`.
   - Reset or delete `subscription_credit_schedule` according to the target plan.
   - Mark plan change `applied`.
   - Set `appliedPaymentId = paymentId`.
6. If no pending upgrade exists:
   - Process as existing normal subscription invoice.

All local writes for step 5 must be in one transaction.

## 12. Accounting Requirements

For `basic_monthly -> pro_monthly`:

| Table | Required result |
| --- | --- |
| `payment` | One row with `providerPaymentId = paymentId`, `planKey = pro_monthly`, `creditsGranted = 4000`. |
| `subscription` | Existing Stripe subscription row is active and has `planKey = pro_monthly`. |
| `user` | `planKey = pro_monthly`, `credits` increased by 4000. |
| `credit_ledger` | One positive row with `reason = subscription_cycle`. |
| `credit_balance_bucket` | One subscription bucket for 4000 credits expiring at `current_period_end`. |
| `subscription_plan_change` | Status changed from `pending` to `applied`. |

For `basic_monthly -> pro_yearly`:

| Table | Required result |
| --- | --- |
| `payment` | One row with `planKey = pro_yearly`, `creditsGranted = 4000`. |
| `subscription` | Existing Stripe subscription row is active and has `planKey = pro_yearly`. |
| `user` | `planKey = pro_yearly`, `credits` increased by 4000. |
| `credit_ledger` | One positive row with `reason = subscription_cycle`. |
| `credit_balance_bucket` | One subscription bucket for the immediate 4000 credit delta expiring at the next scheduled grant time. |
| `subscription_credit_schedule` | Reset to Pro yearly with 11 remaining grants of 5000 credits each. |
| `subscription_plan_change` | Status changed from `pending` to `applied`. |

For `basic_monthly -> basic_yearly`:

| Table | Required result |
| --- | --- |
| `payment` | One row with `planKey = basic_yearly`, `creditsGranted = 0`. |
| `subscription` | Existing Stripe subscription row is active and has `planKey = basic_yearly`. |
| `user` | `planKey = basic_yearly`, `credits` unchanged by the upgrade invoice. |
| `credit_ledger` | No immediate credit row for the upgrade invoice. |
| `credit_balance_bucket` | No immediate bucket for the upgrade invoice. |
| `subscription_credit_schedule` | Reset to Basic yearly with 11 remaining grants of 1000 credits each. |
| `subscription_plan_change` | Status changed from `pending` to `applied`. |

For `pro_monthly -> pro_yearly`:

| Table | Required result |
| --- | --- |
| `payment` | One row with `planKey = pro_yearly`, `creditsGranted = 0`. |
| `subscription` | Existing Stripe subscription row is active and has `planKey = pro_yearly`. |
| `user` | `planKey = pro_yearly`, `credits` unchanged by the conversion invoice. |
| `credit_ledger` | No immediate credit row for the conversion invoice. |
| `credit_balance_bucket` | No immediate bucket for the conversion invoice. |
| `subscription_credit_schedule` | Reset to Pro yearly with 11 remaining grants of 5000 credits each. |
| `subscription_plan_change` | Status changed from `pending` to `applied`. |

For `basic_yearly -> pro_yearly`:

| Table | Required result |
| --- | --- |
| `payment` | One row with `planKey = pro_yearly`, `creditsGranted = 4000`. |
| `subscription` | Existing Stripe subscription row is active and has `planKey = pro_yearly`. |
| `user` | `planKey = pro_yearly`, `credits` increased by 4000. |
| `credit_ledger` | One positive row with `reason = subscription_cycle`. |
| `credit_balance_bucket` | One subscription bucket for the immediate 4000 credit delta expiring at the next scheduled grant time or period end. |
| `subscription_credit_schedule` | Existing annual schedule is converted from Basic to Pro for remaining grants. |
| `subscription_plan_change` | Status changed from `pending` to `applied`. |

For the next normal Pro renewal:

- `pro_monthly` grants 5,000 credits.
- Yearly plans grant the configured initial installment and create the remaining annual schedule.
- Expiration follows the target plan's normal rules.
- Do not reuse the applied upgrade record.

## 13. UI Requirements

The first implementation may keep the existing pricing UI shape.

Required behavior:

- If current plan is `basic_monthly`, the Pro monthly button label should communicate upgrade intent.
- If current plan is `basic_monthly`, Basic yearly and Pro yearly buttons may communicate annual conversion or upgrade intent.
- If current plan is `basic_yearly`, the Pro yearly button should communicate upgrade intent.
- If current plan is `pro_monthly`, the Pro yearly button should communicate annual conversion intent.
- If current plan is a Pro plan, Basic plans should stay disabled as lower tiers.
- If unsupported cross-cycle target is visible, the backend must reject it even if the UI accidentally enables it.

Translation changes must update both:

- `messages/en.json`
- `messages/zh.json`

## 14. Failure Handling

| Failure | Expected behavior |
| --- | --- |
| Stripe update API fails | Mark pending change `failed`; do not grant credits. |
| `invoice.payment_failed` | Do not grant credits; keep change `pending` or mark `failed` if product decides so. |
| Duplicate `invoice.paid` | Acknowledge through existing `payment.providerPaymentId` idempotency. |
| `customer.subscription.updated` arrives before `invoice.paid` | Update plan visibility only; grant no credits until paid invoice. |
| `invoice.paid` arrives before local subscription update event | Webhook accounting must still upsert subscription and grant credit delta. |
| Missing metadata | Return webhook 400 for processable payment events, same existing behavior. |

## 15. Security and Boundary Requirements

- API route must remain covered by `modules/auth/api-policy.ts`.
- Route must continue using `defineApiHandler(...)`.
- Client Components must not import Stripe adapters, DB modules, or server-only billing services.
- Stripe secret key remains server-only.
- Do not expose Stripe subscription ids to unauthenticated clients.

## 16. Tests

### Unit / route tests

Update:

```text
tests/app/api/payments/stripe/checkout/route.test.ts
```

Required cases:

- No active subscription creates Checkout session.
- `basic_monthly -> pro_monthly` creates or reuses pending plan change and calls `updateSubscriptionPlan`.
- `basic_monthly -> basic_yearly` creates or reuses pending plan change and calls `updateSubscriptionPlan`.
- `basic_monthly -> pro_yearly` creates or reuses pending plan change and calls `updateSubscriptionPlan`.
- `basic_yearly -> pro_yearly` creates or reuses pending plan change and calls `updateSubscriptionPlan`.
- `pro_monthly -> pro_yearly` creates or reuses pending plan change and calls `updateSubscriptionPlan`.
- `basic_monthly -> basic_monthly` returns success URL without Stripe call.
- `pro_monthly -> basic_monthly` is rejected.
- `pro_yearly -> pro_monthly` is rejected.
- `basic_yearly -> pro_monthly` is rejected.

### Stripe adapter tests

Add or update tests for:

- Existing subscription item id is reused.
- New price id is the target plan price.
- `proration_behavior` is `always_invoice`.
- `billing_cycle_anchor` is `unchanged` for monthly-to-monthly and yearly-to-yearly.
- `billing_cycle_anchor` is `now` for monthly-to-yearly conversions.
- Idempotency key is passed.
- `payment_method_types` is not passed.

### Webhook service/accounting tests

Update:

```text
tests/extensions/payment/stripe/webhook-service.test.ts
tests/extensions/payment/stripe/webhook-accounting.test.ts
```

Required cases:

- `customer.subscription.updated` changes plan to `pro_monthly` and grants no credits.
- `invoice.paid` with pending upgrade grants exactly 4,000 credits.
- Upgrade credit bucket expiry equals Stripe `current_period_end`.
- `basic_monthly -> pro_yearly` grants 4,000 immediate credits and resets 11 scheduled Pro yearly grants.
- `basic_monthly -> basic_yearly` grants no immediate credits and resets 11 scheduled Basic yearly grants.
- `pro_monthly -> pro_yearly` grants no immediate credits and resets 11 scheduled Pro yearly grants.
- `basic_yearly -> pro_yearly` grants 4,000 immediate credits and converts remaining scheduled grants to Pro yearly.
- Annual upgrade immediate credit expiry equals next scheduled grant time when available.
- Pending upgrade is marked `applied`.
- Duplicate invoice does not grant credits twice.
- Normal renewal after applied upgrade follows the target plan's configured credit rules.

## 17. Validation Commands

After implementation:

```bash
pnpm db:generate
pnpm test tests/app/api/payments/stripe/checkout/route.test.ts tests/extensions/payment/stripe/webhook-service.test.ts tests/extensions/payment/stripe/webhook-accounting.test.ts
pnpm test tests/constants/billing.test.ts
pnpm lint
```

Run `pnpm build` if route, middleware, Next config, or env-sensitive behavior changes beyond this flow.

## 18. Acceptance Criteria

The feature is complete when:

- A Basic monthly user can request Pro monthly upgrade.
- A Basic monthly user can request Basic yearly conversion.
- A Basic monthly user can request Pro yearly upgrade.
- A Basic yearly user can request Pro yearly upgrade.
- A Pro monthly user can request Pro yearly conversion.
- Stripe updates the existing subscription and invoices the prorated monetary difference.
- The application does not calculate monetary difference.
- The application grants credits only after `invoice.paid`.
- `basic_monthly -> pro_monthly` grants exactly 4,000 credits and expires them at Stripe `current_period_end`.
- `basic_monthly -> pro_yearly` grants exactly 4,000 immediate credits and creates 11 remaining Pro yearly scheduled grants.
- `basic_monthly -> basic_yearly` grants no immediate credits and creates 11 remaining Basic yearly scheduled grants.
- `pro_monthly -> pro_yearly` grants no immediate credits and creates 11 remaining Pro yearly scheduled grants.
- `basic_yearly -> pro_yearly` grants exactly 4,000 immediate credits and converts remaining annual scheduled grants to Pro yearly.
- The next normal renewal follows the target plan's normal credit rules.
- Duplicate webhooks do not duplicate payments or credits.
- Unsupported changes are rejected by the backend.
- Tests cover route, Stripe adapter, webhook, accounting, and idempotency behavior.
