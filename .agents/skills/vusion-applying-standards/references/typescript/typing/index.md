# TypeScript typing rules

Dense rules for writing TypeScript types. They enforce [type system discipline](../../principles/type-system-discipline.md). Structural style (casing, enums,
const namespaces, `undefined` over `null`) is in the [TypeScript style guide](../../code-style/typescript-style-guide.md).

## Red flags

| Red flag | Fix |
| --- | --- |
| `any` | specific type, or `unknown` + narrowing |
| `as` cast | type guard that proves the shape |
| `object`, `{}`, `Object`, `Function` | a specific interface or function signature |
| Missing `readonly` on a property/array | `readonly` properties, `ReadonlyArray<T>` |
| `readonly` inside `z.object({ ... })` | remove — that is runtime JS, not type syntax |
| `interface` beside a matching schema | infer the type from the schema instead |
| Exported boundary function without a return type | declare the contract (see below) |
| Return type on a local helper, callback, or component | remove — inference is the truth |
| Function overloads | union return instead |
| Method shorthand `fn(x: T): U` in a type | function property `fn: (x: T) => U` |
| `items[i]!` or `record[key]!` | check for `undefined` |
| Annotation used to narrow | `as const` |
| Annotation used to validate a value | `satisfies` |

## interface vs type

- Object shapes → `interface`; extend with `extends`, not `&`.
- Unions, aliases, function types → `type`.

All properties `readonly`; all arrays `ReadonlyArray<T>`. `readonly` is type
syntax only — never inside a runtime schema call.

## No any, no as

Replace `any` with a specific type or `unknown` + narrowing. Replace casts
with guards:

```ts
// ❌ item as Product
// ✅ if (item.kind === 'product') { /* item is Product here */ }
```

When the checker cannot express a true fact (a generic function whose return
type depends on its input), keep the signature declared, confine the cast to
one line inside the body with a comment saying why, and cover it with a test.

## Schema is the type

Declare the schema once; infer the type under the same name.

```ts
// ✅
const User = z.object({ id: z.string(), name: z.string() });
type User = z.infer<typeof User>;

// ❌ parallel interface + schema that can drift
```

## Inference and `as const` / `satisfies`

Let TypeScript infer when the value makes it obvious. Narrow with `as const`.
Validate a value against a contract with `satisfies` (it checks without
widening). Annotate empty collections where inference cannot help:

```ts
const count = 0;                       // inferred
const errors: Array<Error> = [];       // empty array needs an annotation
const palette = { level: 2 } satisfies Palette; // validated, still narrow
```

`satisfies` applies to values. On a function declaration it is a syntax error
(TS1144): a function's contract is its signature.

## Return types: infer inside, declare at the boundary

| Function | Return type |
| --- | --- |
| Exported from a package entry (`index.ts`) or used across modules | declare |
| Port factory (`createX(): Port`) | declare the port |
| Returns a variant union (`Result`, `{ kind: ... }`) | declare the union |
| Recursive, or an assertion function (`asserts x is T`) | declare (required) |
| Local helper, callback, React component | infer |
| Simple type predicate (`x => x !== undefined`) | infer (TS 5.5+) |

A declared union makes the compiler check every branch: a missing return is
TS2366 and an unknown field in a returned literal is TS2353, both reported at the
definition.

```ts
type Lookup = { kind: 'found'; user: User } | { kind: 'missing' };

// ✅ boundary: the contract is checked against every branch
export function findUser(users: ReadonlyArray<User>, id: string): Lookup {
  const user = users.find((candidate) => candidate.id === id);
  return user === undefined ? { kind: 'missing' } : { kind: 'found', user };
}

// ✅ local helper: inferred
function displayName(user: User) {
  return user.name.trim();
}
```

A declared type does not strip fields from an existing wider object: returning
a stored row typed as `User` still sends its `password`. At a boundary, map the
fields you return explicitly:

```ts
// ❌ row has passwordHash; it passes as User and leaks
function toUser(row: UserRow): User {
  return row;
}

// ✅ explicit mapping
function toUser(row: UserRow): User {
  return { id: row.id, name: row.name };
}
```

## Function members

Use function properties, not method shorthand. Method shorthand is bivariant: an
implementation that accepts a narrower parameter compiles and fails at runtime.

```ts
// ❌
interface Parser { parse(input: string): Result }
// ✅
interface Parser { readonly parse: (input: string) => Result }
```

## Index access

With `noUncheckedIndexedAccess`, `items[0]` and `record[key]` are
`T | undefined`. Check the value, or use `.at()` / `.find()`. Never `!`.
