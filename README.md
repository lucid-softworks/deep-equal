# `@lucid-softworks/deep-equal`

Cycle-safe structural equality for objects, arrays, dates, regular expressions,
typed arrays, maps, and sets.

```ts
import { deepEqual } from "@lucid-softworks/deep-equal";

deepEqual({ labels: ["stable"] }, { labels: ["stable"] }); // true
```

Object prototypes and enumerable string/symbol properties must match. Map keys
and Set values use native identity semantics; Map values are compared deeply.
