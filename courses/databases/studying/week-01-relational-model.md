---
title: The relational model
week: 1
---

A **relation** is a set of tuples. Every relation has a **primary key** that identifies each tuple.

```sql
CREATE TABLE students (
    id         INTEGER PRIMARY KEY,
    name       TEXT NOT NULL,
    enrolled   DATE
);
```
