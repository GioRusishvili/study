---
title: Joins
week: 2
---

```sql
SELECT s.name, c.title
FROM students AS s
JOIN enrollments AS e ON e.student_id = s.id
JOIN courses AS c     ON c.id = e.course_id
WHERE c.credits >= 5
ORDER BY s.name;
```
