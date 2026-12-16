---
title: Abstract data types
week: 3
topic: ADTs
description: Vector, Grid, Stack, Queue, Map and Set.
---

An **abstract data type** describes *what* a collection does, not how it is stored.

```cpp
#include "vector.h"
#include "map.h"

Map<string, int> countWords(const Vector<string>& words) {
    Map<string, int> counts;
    for (const string& w : words) {
        counts[w]++;
    }
    return counts;
}
```

## Which one to use

- **Stack**: last in, first out (undo, matching brackets)
- **Queue**: first in, first out (simulations, BFS)
- **Map**: look up a value by key
- **Set**: membership tests, no duplicates
