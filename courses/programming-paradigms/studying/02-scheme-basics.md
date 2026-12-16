---
title: Scheme basics
topic: Functional
order: 2
---

```scheme
(define (factorial n)
  (if (= n 0)
      1
      (* n (factorial (- n 1)))))

(map (lambda (x) (* x x)) '(1 2 3 4))   ; => (1 4 9 16)
```
