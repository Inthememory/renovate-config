# Exhaustive switches in TypeScript

The TypeScript idiom for making matching exhaustive (see [type system discipline](../principles/type-system-discipline.md)): a `satisfies never` guard in the `default` case, which gives you both compile-time and runtime safety.

## Intention

**Why this standard exists:** A `switch` on a union with no default silently does nothing when a new member is added. `satisfies never` in the default turns that into a compile error at the switch, and still throws at runtime if an unexpected value slips past the types.

## Key points

### `satisfies never` in `default`: adding a variant fails the build

In the `default` branch, reference the discriminant with `satisfies never`. While the union is fully handled the value narrows to `never` and compiles; add a member and it no longer does.

### Throw in that branch: fail closed at runtime

Throw from the default so a value that bypasses the type system at runtime fails loudly instead of returning `undefined`.

### Same guard for `if`/`else` chains and factories: not only `switch`

The never-guard works anywhere you branch on a closed set, including a factory that picks a variant.

## Reference example

```ts
// ❌ No default: a new `kind` silently falls through
function price(item: CartItem) {
  switch (item.kind) {
    case 'product':
      return item.unitPrice * item.qty;
    case 'service':
      return item.hourlyRate * item.hours;
  }
}

// ✅ satisfies never: compile error on a new kind, throw at runtime
function price(item: CartItem) {
  switch (item.kind) {
    case 'product':
      return item.unitPrice * item.qty;
    case 'service':
      return item.hourlyRate * item.hours;
    default:
      throw new Error(`unhandled kind: ${item.kind satisfies never}`);
  }
}
```

## Errors to avoid

| Error | Why it's a problem | Prefer |
| ----- | ------------------ | ------ |
| `switch` on a union with no `default` | New member falls through silently | `satisfies never` default |
| `default` that returns a fallback | Hides the missing case | Throw with a `satisfies never` guard |
| `as never` in the default | Casts past the check instead of proving it | `satisfies never` |

## More information

- [Type system discipline](../principles/type-system-discipline.md)
