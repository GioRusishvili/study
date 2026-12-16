---
title: Merge sort
week: 1
---

Split in half, sort each half, merge. The recurrence $T(n) = 2T(n/2) + O(n)$ gives $T(n) = O(n \log n)$.

```cpp
void mergeSort(vector<int>& a, int lo, int hi) {
    if (hi - lo < 2) return;
    int mid = (lo + hi) / 2;
    mergeSort(a, lo, mid);
    mergeSort(a, mid, hi);
    inplace_merge(a.begin() + lo, a.begin() + mid, a.begin() + hi);
}
```
