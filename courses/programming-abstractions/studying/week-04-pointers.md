---
title: Pointers and dynamic memory
week: 4
topic: Memory
---

```cpp
int* p = new int(42);   // allocate on the heap
cout << *p << endl;     // dereference: prints 42
delete p;               // give the memory back
p = nullptr;
```

Every `new` needs exactly one matching `delete`; every `new[]` needs `delete[]`.
