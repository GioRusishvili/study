---
title: Top student per course
---

For each course, list the student with the highest grade.

```sql
SELECT course_id, student_id, grade
FROM (
    SELECT *, RANK() OVER (PARTITION BY course_id ORDER BY grade DESC) AS r
    FROM enrollments
) ranked
WHERE r = 1;
```
