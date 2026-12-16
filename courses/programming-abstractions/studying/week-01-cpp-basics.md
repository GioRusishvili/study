---
title: C++ basics
week: 1
description: Types, functions, references and the Stanford-style libraries.
---

C++ is statically typed and compiled. Every variable has a type that is fixed when the program is compiled.

## Pass by value vs. by reference

```cpp
void incrementCopy(int n) { n++; }      // changes a copy
void increment(int& n) { n++; }         // changes the caller's variable

int main() {
    int x = 5;
    incrementCopy(x);   // x is still 5
    increment(x);       // x is now 6
    return 0;
}
```

> Pass large objects as `const T&`: no copy, and the function promises not to change them.

## Strings

| Operation | Code | Note |
| --- | --- | --- |
| Length | `s.length()` | also `s.size()` |
| Substring | `s.substr(start, len)` | `len` is optional |
| Find | `s.find("ab")` | returns `string::npos` if absent |

- [x] Read chapter 1
- [ ] Finish section handout
