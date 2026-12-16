## Query order

```sql
SELECT    columns
FROM      table
JOIN      other ON condition
WHERE     row filter
GROUP BY  columns
HAVING    group filter
ORDER BY  columns
LIMIT     n;
```

## Normal forms

- **1NF**: atomic values
- **2NF**: no partial dependency on a composite key
- **3NF**: no transitive dependencies
- **BCNF**: every determinant is a candidate key
