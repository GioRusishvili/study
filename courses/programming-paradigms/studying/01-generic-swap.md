---
title: Generic programming with void*
topic: Imperative C
order: 1
---

C has no templates, so generic code works on raw bytes.

```c
void swap(void *a, void *b, size_t size) {
    char buffer[size];
    memcpy(buffer, a, size);
    memcpy(a, b, size);
    memcpy(b, buffer, size);
}
```
