---
title: Sum of digits
topic: Recursion
order: 1
description: Warm-up recursion on integers.
---

Write `int sumOfDigits(int n)` recursively. `sumOfDigits(1729)` returns `19`.

<details>
<summary>Solution</summary>

```cpp
int sumOfDigits(int n) {
    if (n < 10) return n;
    return n % 10 + sumOfDigits(n / 10);
}
```

</details>
