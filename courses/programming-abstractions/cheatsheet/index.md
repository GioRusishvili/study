---
title: Cheatsheet
---

## Containers

| ADT | Add | Remove | Lookup |
| --- | --- | --- | --- |
| `Vector` | `add(x)` $O(1)$ | `remove(i)` $O(n)$ | `v[i]` $O(1)$ |
| `Stack` | `push(x)` | `pop()` | `peek()` |
| `Queue` | `enqueue(x)` | `dequeue()` | `peek()` |
| `Map` | `m[k] = v` | `remove(k)` | `m[k]`, `containsKey(k)` |
| `Set` | `add(x)` | `remove(x)` | `contains(x)` |

## Loops

```cpp
for (int i = 0; i < v.size(); i++) { /* index */ }
for (const auto& x : v)          { /* each element */ }
```

## Recursion template

```cpp
ReturnType solve(Input in) {
    if (/* base case */) return /* answer */;
    // make the problem smaller, recurse, combine
}
```

## Backtracking template

```cpp
bool explore(State& s) {
    if (isSolution(s)) return true;
    for (Choice c : choices(s)) {
        make(s, c);
        if (explore(s)) return true;
        unmake(s, c);           // undo
    }
    return false;
}
```
