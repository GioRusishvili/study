---
title: Reverse a linked list
topic: Linked lists
description: In place, with three pointers.
---

```cpp
struct Node { int data; Node* next; };

Node* reverse(Node* head) {
    Node* prev = nullptr;
    while (head != nullptr) {
        Node* next = head->next;
        head->next = prev;
        prev = head;
        head = next;
    }
    return prev;
}
```
