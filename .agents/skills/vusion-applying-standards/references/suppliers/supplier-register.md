# Register a supplier

A supplier the company pays is registered by these key points: the CTO has approved paying it, and Vusion can pay it by bank transfer or through a marketplace such as Azure.

## Intention

**Why this standard exists:** So that a supplier the company pays is one the company can actually pay, and that payment has been approved. Vusion pays suppliers by bank transfer, or through a marketplace such as Azure. The account that paid card-billed tools closes in December 2026, with no replacement account.

**Golden rule**

When a supplier is paid, the CTO approves it.

## Key points

**Estimated time**

A few minutes, each time a supplier is registered or a paid tool is chosen or renewed

### A paid supplier is approved by the CTO

The company pays the supplier only after the CTO has approved that supplier.

### Payable by bank transfer, or by a marketplace such as Azure

The vendor sends an invoice that the company pays by bank transfer, or the product is bought through a marketplace the company already pays, such as the Azure marketplace. Confirm that method before a trial starts.

### A technology supplier is recorded on the tech radar

The [tech radar](../../../tech-radar/page.md) holds the level of each product. A tool that fails these key points leaves at `deprecated` while it is removed, then `forbidden` once it is gone. The recommendation's Why names this page.

## Errors to avoid

| Error | Why it’s a problem | Prefer |
| ----- | ------------------ | ------ |
| **A trial opened on a personal card** | The company cannot take the subscription over | Confirm the payment method before the trial |

## More information

Two tools from the 14 December 2026 handoff also leave because the team does not use them enough to justify the subscription. That reason is written on the recommendation, next to this standard.

- [Segment for Product Tracking](../../../tech-radar/needs/product-tracking/segment/page.md) will not be renewed for 2027. Remove it before 31 December 2026.
- [Nx for Build System](../../../tech-radar/needs/build-system/nx/page.md) stays restricted to the `vusionlive` repository. Nx Cloud is not used, and its billing is revoked once the removal is accepted.

Mailgun moves to SendGrid bought through the Azure marketplace. That radar change is [hivemind#522](https://github.com/Inthememory/hivemind/pull/522).
