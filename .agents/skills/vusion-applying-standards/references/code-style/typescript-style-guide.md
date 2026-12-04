# Code styleguide for TypeScript

## Intention

Compared to other languages, JavaScript does not have one explicit style guide. Many inconsistencies in formatting and naming create confusion.

This standard describes and enforces the company conventions and avoids implicit rules as much as possible.

This page covers **structural style** (imports, exports, casing, enums, const namespaces, generics, `undefined` over `null`) and the **language rules** (variables, functions, equality, control flow, errors, comments, disallowed features). The **type-safety mechanics** (`readonly`, no `any`/`as`, `as const`/`satisfies`, no explicit return types) live in [Typing](../typescript/typing/index.md), which applies [type system discipline](../principles/type-system-discipline.md).

**Requirements**

- Knowledge of JavaScript and/or TypeScript

## Key points

### Imports

#### Order

Let `eslint --fix` sort imports.

<!-- eslint-skip -->

Import order

```tsx
// type, from packages
import type { {{PascalCase}} } from '{{package}}';

// value, Node and packages in one group
import { {{camelCase}} } from 'node:{{builtin}}';
import { {{camelCase}} } from '{{package}}';

// type, relative
import type { {{PascalCase}} } from './{{file}}.js';

// value, relative
import { {{camelCase}} } from './{{file}}.js';
```

### Example

Good

```tsx
  import type { Rule } from 'eslint';

  import { readdirSync } from 'node:fs';
  import { z } from 'zod';

  import type { Skill } from './types.js';

  import { loadSkill } from './loadSkill.js';
  ```

#### Import type

Mark a type-only symbol with `type`. `verbatimModuleSyntax` requires it.

<!-- eslint-skip -->

Type-only import

```tsx
import type { {{PascalCase}} } from '{{package}}';

// type and value from the same module
import { type {{PascalCase}}, {{camelCase}} } from '{{package}}';
```

### Example

Good

```tsx
  import type { Rule } from 'eslint';

  import { type Dirent, readdirSync } from 'node:fs';
  ```

<!-- eslint-skip -->

Bad: compile error

```tsx
  import { Rule } from 'eslint';
  ```

#### Import paths

Use a relative path inside a package. Use the package name across packages.

<!-- eslint-skip -->

Import path

```tsx
// same package — .js is the runtime path (Node16)
import { {{camelCase}} } from './{{file}}.js';

// other package
import { {{camelCase}} } from '{{package}}';
```

### Example

Good

```tsx
  import { defineConfig } from '@inthememory/eslint-config';

  import { loadSkill } from './loadSkill.js';
  ```

<!-- eslint-skip -->

Bad: missing extension

```tsx
  import { loadSkill } from './loadSkill';
  ```

<!-- eslint-skip -->

Bad: reaches into another package

```tsx
  import { defineConfig } from '../../eslint-config/src/defineConfig.js';
  ```

#### Named versus namespace imports

Prefer a named import.

<!-- eslint-skip -->

Import kind

```tsx
import { {{camelCase1}}, {{camelCase2}} } from '{{package}}';

// many symbols from one large module
import * as {{camelCase}} from './{{file}}.js';

// only when the module exports a default
import {{camelCase}} from 'node:{{builtin}}';
```

### Example

Good: named

```tsx
  import { describe, expect, it } from 'vitest';
  ```

Good: namespace

```tsx
  import * as config from './config.js';
  ```

Good: default, because node:path exports one

```tsx
  import path from 'node:path';
  ```

### Exports

<!-- eslint-skip -->

Export declaration

```tsx
// ✓ named ONLY
// ✓ immutable ONLY (no let exports)
// ✕ default forbidden (unless tool explicitly requires it)

export function {{camelCase}}() {}

export type { {{PascalCase}} } from './{{file}}.js'; // re-export a type
export * from './{{file}}.js'; // re-export everything

function {{camelCase}}() {} // used only here (not exported)
```

### Example

Good

```tsx
  export function loadSkill() {}
  export type { Skill } from './types.js';
  ```

Good: mutable state with a getter

```tsx
  let count = 0;

  export function getCount() {
    return count;
  }

  export function increment() {
    count += 1;
  }
  ```

<!-- eslint-skip -->

Bad: let export (mutable)

```tsx
  export let count = 0;
  ```

<!-- eslint-skip -->

Bad: default export

```tsx
  export default function loadSkill() {}
  ```

#### Export visibility

Export only what other modules use.

<!-- eslint-skip -->

Export surface

```tsx
// used outside this file
export function {{camelCase}}() {}

// used only here
function {{camelCase}}() {}
```

### Class

Classes are not recommended; see [Why avoid using classes?](#why-avoid-using-classes) below.

<!-- eslint-skip -->

Class declaration

```tsx
class {{PascalCase}} {
  {{camelCase}} = ...
}
```

### Example

Good: example of class

```tsx
  class MyComponent {
    myProperty = 1;

    myFunction() {}
  }
  ```

### Constants, variables, and functions

<!-- eslint-skip -->

Variable/Constant declaration

```tsx
export const {{UNDERSCORE_UPPER_CASE}} = ...;
```

### Example

Good: constant declaration

```tsx
  import { useState } from 'react';

  export const MY_CONFIGURATION = 'foo';
  ```

<!-- eslint-skip -->

Function declaration

```tsx
function {{camelCase}}({{camelCase1}}: ..., {{camelCase2}}: ...) {
  // Scoped variables
  const {{camelCase}} = ...;
  let {{camelCase}} = ...;
}
```

### Example

Good: function declaration

```tsx
  function myFunction(myParameter: string) {
    const myVariable = myParameter;
  }
  ```

<!-- eslint-skip -->

React Component declaration (Exception: use PascalCase)

```tsx
function {{PascalCase}}({{camelCase1}}: ..., {{camelCase2}}: ...) {
  const {{camelCase}} = ...;
  let {{camelCase}} = ...;
}
```

### Example

Good: React component declaration

```tsx
  function MyButton() {
    const [count, setCount] = useState(0);
    return (
      <button onClick={() => setCount((c) => c + 1)} type="button">
        {count}
      </button>
    );
  }
  ```

### Types and interfaces

#### Simple types

Use `interface` for an object shape. Use `type` for unions, mapped, and derived types. See [Why `interface` for object shapes?](#why-interface-for-object-shapes).

<!-- eslint-skip -->

Type/interface declaration

```tsx
interface {{PascalCase}} {
  {{camelCase}}: ...;
}

interface {{PascalCase}} extends {{PascalCase1}} {} // extend, do not intersect

type {{PascalCase}} = {{PascalCase1}} | {{PascalCase2}};
```

### Example

Good

```tsx
  interface Admin extends User {
    role: 'admin';
  }

  type Member = Admin | User;

  interface User {
    name: string;
  }
  ```

<!-- eslint-skip -->

Bad: object shape as a type alias

```tsx
  type User = {
    name: string;
  };
  ```

<!-- eslint-skip -->

Bad: intersection to extend

```tsx
  type Admin = User & { role: 'admin' };
  ```

#### Generic types

Use either a single letter such as `T` or `PascalCase`.

<!-- eslint-skip -->

Generic type declaration (1 parameter)

```tsx
interface {{PascalCase}}<T | {{PascalCase}}> {} // T is the convention for an obvious unique type parameter
```

<!-- eslint-skip -->

Generic type declaration (2+ parameters)

```tsx
interface {{PascalCase}}<{{PascalCase1}}, {{PascalCase2}}, ...> {}
```

### Example

Good: generic declaration (1 parameter with T)

```tsx
  interface Bag<T> {
    content: Array<T>; // T is obviously the type of the content
  }
  ```

Good: generic declaration (2 parameters with Input and Output)

```tsx
  interface Transformer<Input, Output> {
    transform: (input: Input) => Output; // Name type parameters to be explicit
  }
  ```

<!-- eslint-skip -->

Bad: break convention

```tsx
  interface Bag<A> {
    content: Array<A>; // T should be used
  }
  ```

<!-- eslint-skip -->

Bad: use unclear short names

```tsx
  interface MyMap<T, U> { // Not clear what T and U are, prefer Map<Key, Value>
    get: (t: T) => U;
  }
  ```

### Namespace, schema

A namespace acts like a class with only static methods. Each method relates to the same type. A practical advantage is inheritance or composition using a simple spread (`...`) operator.

<!-- eslint-skip -->

Const Namespace, Schema declaration (recommended)

```tsx
export type {{PascalCase}} = ...; // name the type like the namespace

export const {{PascalCase}} = {
  {{camelCase}}() {},

  // Conventionally use `self` as first parameter instead of `this`
  {{camelCase}}(self: {{PascalCase}}, ...) {},
};
```

<!-- eslint-skip -->

TS Namespace  (deprecated)

```tsx
export type {{PascalCase}} = ...; // valid: same name as namespace

export namespace {{PascalCase}} {
  // ...
}
```

TypeScript `namespace` is not recommended; see [Why avoid TS enum and namespaces?](#why-avoid-ts-enum-and-namespaces).

### Example

Good: Zod schema

```tsx
  export const Person = z.object({ name: z.string() });
  export type Person = z.infer<typeof Person>;
  ```

Good: Pseudo-class declaration (instances are plain objects)

```tsx
  export type List<T> = undefined | { head: T; tail: List<T> };

  export const List = {
    ...Enumerable(), // namespace-style composition
    empty<T>(): List<T> {
      return undefined;
    },
    prepend<T>(self: List<T>, element: T): List<T> {
      return { head: element, tail: self };
    },
  };

  const list = List.empty<string>();
  const listWithHello = List.prepend(list, 'hello');
  ```

<!-- eslint-skip -->

Bad: different name for the type and the namespace

```tsx
  export const PersonSchema = z.object(...);
  export type Person = z.infer<typeof PersonSchema>;
  ```

### Enums

<!-- eslint-skip -->

Const enum declaration (recommended)

```tsx
const {{PascalCase}} = {
  {{PascalCase1}}: ...,
  {{PascalCase2}}: ...,
  // ...
} as const; // as const is required to make the enum readonly and literal correctly inferred

type {{PascalCase}} = (typeof {{PascalCase}})[keyof typeof {{PascalCase}}];
```

<!-- eslint-skip -->

TypeScript enum  (deprecated)

```tsx
enum {{PascalCase}} {
  {{PascalCase1}} = 1,
  {{PascalCase2}} = 2,
  // ...
}
```

TypeScript `enum` is not recommended; see [Why avoid TS enum and namespaces?](#why-avoid-ts-enum-and-namespaces).

### Example

Good: const enum declaration

```tsx
  const Color = {
    Blue: 'blue',
    Green: 'green',
    Red: 'red',
  } as const;
  type Color = (typeof Color)[keyof typeof Color]; // 'red' | 'green' | 'blue'
  ```

<!-- eslint-skip -->

Bad: wrong property casing

```tsx
   const Color = {
    red: 'red', // ✕ Should not be in lowercase, any value is allowed
    GREEN: 'green', // ✕ Should not be in uppercase, any value is allowed
    blue_green: 'blue_green', // ✕ Should not be in snake_case, any value is allowed
  } as const;
  type Color = (typeof Color)[keyof typeof Color]; // 'red' | 'green' | 'blue_green'
  ```

### Nullable: `undefined` vs `null`

Use `undefined`. Do not use `null`. See [Why prefer `undefined` over `null`?](#why-prefer-undefined-over-null).

### Variables

`const` by default. `let` only when the variable is reassigned. Never `var`. One variable per declaration.

<!-- eslint-skip -->

Variable declaration

```tsx
const {{camelCase}} = ...; // never reassigned
let {{camelCase}} = ...; // reassigned later
```

### Example

Good

```tsx
  const name = 'Ada';
  let attempts = 0;
  attempts += 1;
  ```

<!-- eslint-skip -->

Bad: var is function-scoped

```tsx
  var name = 'Ada';
  ```

<!-- eslint-skip -->

Bad: two variables in one declaration

```tsx
  let a = 1, b = 2;
  ```

### Functions and callbacks

A named function is a `function` declaration. A callback is an arrow function.

<!-- eslint-skip -->

Function and callback

```tsx
function {{camelCase}}(...) {}

{{array}}.map(({{camelCase}}) => {{function}}({{camelCase}}));
```

### Example

Good

```tsx
  function parseCount(input: string) {
    return Number(input.trim());
  }

  const counts = inputs.map((input) => parseCount(input));
  ```

<!-- eslint-skip -->

Bad: function expression

```tsx
  const counts = inputs.map(function (input) {
    return parseCount(input);
  });
  ```

### Equality and coercion

Compare with `===` and `!==`. `== null` is the one exception: it matches `null` and `undefined`. Call `String()`, `Number()`, or `Boolean()` without `new`.

<!-- eslint-skip -->

Equality and coercion

```tsx
{{a}} === {{b}};
{{a}} == null;

String({{value}});
```

### Example

Good

```tsx
  const isDone = status === 'done';
  const port = Number(env.PORT);
  const label = String(count);
  ```

<!-- eslint-skip -->

Bad: loose equality coerces

```tsx
  if (count == '0') {} // true when count is 0
  ```

<!-- eslint-skip -->

Bad: wrapper object

```tsx
  const flag = new Boolean(false); // truthy
  ```

### Control flow

Use braces when the body spans more than one line. Iterate with `for...of`. A `switch` case ends with `break`, `return`, or `throw`. A `switch` over a closed union follows [Exhaustiveness](../typescript/exhaustiveness.md).

<!-- eslint-skip -->

Control flow

```tsx
if ({{condition}}) {
  ...
}

for (const {{camelCase}} of {{iterable}}) {}

for (const [{{key}}, {{value}}] of Object.entries({{object}})) {}
```

### Example

Good

```tsx
  function setHeaders(request: Request, headers: Record<string, string>) {
    if (Object.keys(headers).length === 0) {
      return;
    }

    for (const [name, value] of Object.entries(headers)) {
      request.headers.set(name, value);
    }
  }
  ```

<!-- eslint-skip -->

Bad: multi-line body without braces

```tsx
  if (items.length === 0)
    return;
  ```

<!-- eslint-skip -->

Bad: for...in also walks the prototype chain

```tsx
  for (const name in headers) {}
  ```

### Errors

Throw only `Error` instances. Reject a promise with an `Error`. A caught value is `unknown`: narrow it before use. Keep a `try` block to the statements that can throw.

<!-- eslint-skip -->

Throw and catch

```tsx
throw new Error('{{what failed}}', { cause: {{error}} });

try {
  ...
} catch (error: unknown) {
  if (error instanceof {{ErrorClass}}) {}
  throw error;
}
```

### Example

Good

```tsx
  try {
    config = JSON.parse(text);
  } catch (error: unknown) {
    throw new Error('config.json is not valid JSON', { cause: error });
  }
  ```

<!-- eslint-skip -->

Bad: no stack trace

```tsx
  throw 'config.json is not valid JSON';
  ```

<!-- eslint-skip -->

Bad: swallowed error

```tsx
  try {
    config = JSON.parse(text);
  } catch {}
  ```

### Comments

`/** JSDoc */` documents what a caller reads. `//` explains the implementation. A comment adds what the name and the type do not say. A JSDoc lists each parameter with `@param`; describe it only when the name and the type are not enough.

<!-- eslint-skip -->

Comments

```tsx
/**
 * {{what a caller must know}}
 *
 * @param {{camelCase}}
 */
export function {{camelCase}}({{camelCase}}: {{Type}}) {
  // {{why the code does this}}
}
```

### Example

Good

```tsx
  /**
   * Retries on 429 only; other errors reach the caller.
   *
   * @param url
   */
  export function fetchWithRetry(url: string) {}
  ```

<!-- eslint-skip -->

Bad: restates the name and the type

```tsx
  /** @param url The url string. */
  export function fetchWithRetry(url: string) {}
  ```

### Compiler suppressions

Fix the type first; see [Typing](../typescript/typing/index.md). Do not use `@ts-nocheck`. A suppression states its reason. Prefer `@ts-expect-error` over `@ts-ignore`.

<!-- eslint-skip -->

Expected error

```tsx
// @ts-expect-error {{why this input is invalid on purpose}}
{{call}}({{invalidInput}});
```

### Disallowed features

| Feature | Why | Prefer |
| ------- | --- | ------ |
| `eval`, `new Function(string)` | Runs unchecked code; blocked by strict CSP | A function or a lookup table |
| `with` | Banned in strict mode | Destructuring |
| `new String`, `new Number`, `new Boolean` | `new Boolean(false)` is truthy | `String()`, `Number()`, `Boolean()` |
| `Array()` constructor | `Array(2)` and `Array(2, 3)` disagree | `[]`, `Array.from({ length })` |
| Changing built-in prototypes or globals | Breaks other code at a distance | A function in a module |
| `debugger` | Stops every runtime that reaches it | Breakpoints in the debugger |
| Non-standard or proposal syntax | Can change or disappear | Syntax in the current ECMA-262 |

## Errors to avoid

- **Acronym spelling** — follow the dedicated standard: [*Choose the right name*](./naming.md).
- **Catch-all `try`** — a large `try` hides which statement failed. Wrap only the statements that can throw.
- **Empty `catch`** — the error disappears. Handle it, or rethrow with `cause`.

## More information

### Why these import rules?

- **Order**: a fixed order removes diff noise. [`@inthememory/eslint-config`](https://github.com/Inthememory/project-config/tree/main/packages/eslint-config) owns it.
  - **`type`**: transpilers erase a type import only when it is marked.
  - **`.js`**: with `Node16` resolution, the specifier is the runtime path.

### Why avoid TS enum and namespaces?

Enum and `namespace` are not part of JavaScript. Many runtimes effectively execute TypeScript after only erasing types, so `enum` and `namespace` can fail at runtime if emitted as non-erasable syntax.

  You can forbid them at compile time with `erasableSyntaxOnly` in `tsconfig.json` (TypeScript 5.8+).

  - [Erasable syntax only — Total TypeScript](https://www.totaltypescript.com/erasable-syntax-only)

### Why avoid using classes?

They are not forbidden, but they are strongly discouraged because:

  - `instanceof` does not work across JavaScript realms (for example iframes), even with the same library code—each realm has its own class reference.
  - Inheritance and classic OOP bring well-known design issues (for example the diamond problem).

  Further reading: [Stop Using JavaScript Classes!](https://medium.com/@araujjohnny/stop-using-javascript-classes-d0b6890ef097)

### Why `XMLHttpRequest` in JS?

`XMLHttpRequest` is not part of the ECMAScript standard. It was introduced by Internet Explorer and became ubiquitous with early Ajax applications.

  If we applied strict acronym casing everywhere, the name would be closer to `XMLHTTPRequest`.

### What is a “const namespace” and when to use it?

A **const namespace** is common in functional styles (for example in OCaml modules). In TypeScript it is a plain object that holds functions related to one type:

```tsx
  export interface Foo { bar: string; foo: boolean }

  export const Foo = {
    create(foo: boolean): Foo {
      return { bar: '', foo };
    },
    withFoo(self: Foo, fooNew: boolean): Foo {
      return { ...self, foo: fooNew };
    },
  };
  ```

  Using the same name for the `const` and the `type` is valid in TypeScript and is a common pattern—similar to how many codebases model “classes” without `class`.

  One import can refer to both the type and the runtime object:

```tsx
  import { Foo } from 'foo';

  function doSomething(): Foo {
    const fooObj = Foo.create();
    return fooObj;
  }
  ```

`Foo` is both a type and a value, so one value import covers both. A name that is only a type uses `import type` or an inline `type` modifier — see [Imports](#imports).

### Why prefer `undefined` over `null`?

Some companies and style guides discourage `null`; see for example the [TypeScript wiki — coding guidelines (null and undefined)](https://github.com/Microsoft/TypeScript/wiki/Coding-guidelines#null-and-undefined).

  Pick one; this standard chooses **`undefined`** because it aligns better with everyday JavaScript:

  - `typeof undefined === 'undefined'` vs `typeof null === 'object'`
  - Array access with `noUncheckedIndexedAccess`:

```tsx
    const array: Array<number> = [];
    const i = 0;
    const x = array[i]; // number | undefined (with noUncheckedIndexedAccess)
    const y = array.at(i); // number | undefined
    ```

  - Optional properties:

```tsx
    const object: { foo?: string } = {};
    object.foo; // string | undefined
    ```

### Why `interface` for object shapes?

- **Lint**: `ts/consistent-type-definitions` in [`@inthememory/eslint-config`](https://github.com/Inthememory/project-config/tree/main/packages/eslint-config) enforces it.
  - **Speed**: the compiler caches an `interface` by name. It recomputes an intersection (`&`) on most checks ([TypeScript performance wiki](https://github.com/microsoft/TypeScript/wiki/Performance#preferring-interfaces-over-intersections)).
  - **Errors**: an `extends` conflict fails at the declaration. An intersection conflict silently becomes `never`.
  - **Caveat**: two interfaces with the same name merge. `ts/no-unsafe-declaration-merging` flags it.

### Why these language rules?

They follow the [Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html#language-features), cut to the rules that change what code does.

  - **`const`, no `var`**: `var` is function-scoped and hoisted.
  - **Arrow callbacks**: an arrow keeps the outer `this`; a `function` expression rebinds it.
  - **`===`**: `==` coerces both sides before comparing. `== null` is the one coercion worth keeping.
  - **No wrapper objects**: `new Boolean(false)` is an object, so it is truthy.
  - **`for...of`**: `for...in` includes inherited enumerable properties.
  - **`Error` only**: only an `Error` carries a stack trace.
  - **`@ts-expect-error` over `@ts-ignore`**: `@ts-expect-error` fails once the error is gone; `@ts-ignore` keeps hiding the next errors on that line.
