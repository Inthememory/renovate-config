# The type checker is a proof assistant

Use the type checker to eliminate impossible states, mismatched primitives, and unhandled variants at compile time—for free, on every keystroke.

## Why

A case the types let you ignore becomes a runtime failure the compiler could have stopped. Prefer defining errors and special cases out of existence over proliferating handlers for them.

## When it applies

Any statically-typed language. The [TypeScript typing standard](../typescript/typing/index.md) grounds each rule in concrete syntax.

## Patterns

### Make illegal states unrepresentable: model variants as sum types so contradictions don't compile

Use discriminated unions, enums with payloads, or sealed classes. A bag of optional fields like `{ completed: boolean; completedAt?: Date }` admits the meaningless `completed: true` with no date; derive the flag from a single source, or model the variants explicitly as `{ kind: 'open' } | { kind: 'done'; at: Date }`. If a bug makes you ask "can this combination actually happen?", the type is too loose.

### Types are constructions, not restrictions: build from valid pieces instead of carving with runtime checks

A non-empty list is a head plus a rest, not a list with a length check; a valid time range is a start plus a duration, not two timestamps you must keep ordered. Choose the shape that cannot build the illegal value, then expose the interface callers need on top of it.

### Keep types as narrow as possible: literal unions over open primitives, preserved to the call site

A type is a set of allowed values; the smaller that set, the more bugs are impossible by construction and the sharper autocomplete and narrowing become. Prefer `'red' | 'green' | 'blue'` over `string`, specific shapes over untyped bags, and keep that narrowness all the way to the call site instead of widening it with a declared annotation.

### Infer the implementation, declare the contract: inference inside a module, a declared type at its boundary

An inferred type always matches the body, so inside a module it is the truth for free; an annotation there is a second source that can be wider, narrower, or stale. At a boundary the roles flip: callers depend on the signature, so it must be stated once and the body checked against it. A declared contract turns a missing branch, an extra field, or a widened result into an error at the definition, not ten call sites away. A contract is any shape another module relies on: an exported function, a port, a variant result. Everywhere else, narrow values instead of annotating them.

### Brand semantic primitives: `UserId` and `OrderId` must never be interchangeable

Both are strings underneath. Give each a distinct branded, opaque, or newtype identity, validate it once at creation, and trust the type everywhere downstream.

### Parse external data at the boundary: turn untyped input into the typed model at the edge

RPC payloads, JSON, config files, environment variables, CLI args, and database rows are untyped until proven. Put a parse step at every boundary so the core never handles `unknown`—only values that have already been proven.

### Never lie to the type checker: prove facts instead of asserting them

Casts, unsafe coercions, and assertion functions that bypass the checker are latent runtime crashes. If the compiler can't prove a fact, prove it—validate, narrow, or refine the model—rather than asserting it with an unchecked `as` or disabling checking with `any`.

### Make matching exhaustive: a new variant must break the build, not fall through

When you branch on a closed set, assert the impossible branch is `never` (and still fail closed at runtime). Adding a member then surfaces as a compile error at the exact spot instead of a silent fallthrough discovered months later.

### Derive types from the authoritative schema: one shape, inferred, never a parallel definition

When something already defines a shape—a validation schema, a protobuf, an OpenAPI/GraphQL spec, a database migration, a design-token file—derive the type from it instead of hand-rolling a parallel definition that can drift. Declare the schema once; infer the type under the same name.

### Strengthen types only where partiality appears: push a check into the type, then stop

A runtime assertion, null check, or "this should never happen" throw marks the one place a type is too weak—push that check up into the type, then stop. The checker's job is to track the cases each call site must handle, not to describe the data as precisely as physically possible. Prefer total functions: `sum` of an empty list is `0`, so it takes the plain list; `head` of an empty list has no answer, so it demands a non-empty one.

## Balance

### Derive coupled types, decouple independent ones

Derive a type only when the two shapes must change together, such as a type and its schema. Two modules that merely look alike today get their own types: a derivation would tie them together, so a change in one breaks the other. Type-level cleverness that nobody can read costs more than the duplication it removes.

### Contain the escape hatch: one unchecked line, behind a typed signature, covered by a test

Some true facts are beyond the checker, such as a generic function whose result type depends on its input. Then keep the declared signature honest, confine the unchecked assertion to one line inside the function, say why next to it, and let a test prove what the compiler cannot. An escape that leaks into the signature or spreads to callers is a lie, not a containment.

## Tests

- Can I write a comment explaining when this combination of fields is valid? If yes, the type is too loose—split it into a sum type.
- Am I reaching for `string` or `number` where only a handful of values are valid? Use a literal union.
- Does another module depend on this signature? Declare it, and let the compiler check the body against it.
- Is this annotation inside a module, restating what the compiler infers? Delete it; narrow with `as const`, validate with `satisfies`.
- Am I deriving this type because the shapes must change together, or only because they look alike today? If they only look alike, decouple them.
- Do two of my arguments share a primitive type but mean different things? Brand them.
- Where did this `any`, this `as`, this assertion come from? Trace it back to the boundary and validate there instead.
- If a new variant is added next month, will the compiler point to every place that must change? If not, the match isn't exhaustive.
- Is this type duplicating a shape another file already owns? Derive it instead.
- Am I strengthening this type to keep a function total, or just to be more precise? If nothing would otherwise fail, keep the plain type.

## More information

- TypeScript syntax: [Typing](../typescript/typing/index.md), [Exhaustiveness](../typescript/exhaustiveness.md)
- Structural style: [TypeScript style guide](../code-style/typescript-style-guide.md)
