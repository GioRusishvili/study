---
title: List all subsets
topic: Recursion
order: 2
description: Classic include / exclude backtracking.
---

Print every subset of a `Vector<int>`.

```cpp
void listSubsets(const Vector<int>& v, int i, Vector<int>& chosen) {
    if (i == v.size()) {
        cout << chosen << endl;
        return;
    }
    listSubsets(v, i + 1, chosen);   // exclude v[i]
    chosen.add(v[i]);
    listSubsets(v, i + 1, chosen);   // include v[i]
    chosen.remove(chosen.size() - 1);
}
```
