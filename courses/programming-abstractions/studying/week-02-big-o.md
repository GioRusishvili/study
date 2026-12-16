---
title: Big-O notation
week: 2
topic: Complexity
description: How running time grows with input size.
---

We say $f(n) = O(g(n))$ if there are constants $c > 0$ and $n_0$ such that

$$
f(n) \le c \cdot g(n) \quad \text{for all } n \ge n_0.
$$

| Complexity | Name | Example |
| --- | --- | --- |
| $O(1)$ | constant | `vec[i]` |
| $O(\log n)$ | logarithmic | binary search |
| $O(n)$ | linear | one loop |
| $O(n \log n)$ | linearithmic | merge sort |
| $O(n^2)$ | quadratic | nested loops |
