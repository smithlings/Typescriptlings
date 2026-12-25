# Type level: types that rule out mistakes

A type can do more than describe a value. It can refuse a payment without a
card number, or an order that is sent before it is paid, and it does so
before anything runs. The tools are:

- conditional types, a question in a type: `T extends string ? A : B`. With
  `infer` such a question can also name a part of T. If T is a union, the
  question is asked for each member separately, and the answers are joined:
  with `type Texts<T> = T extends string ? T : never`, `Texts<"a" | 7 | "b">`
  is `"a" | "b"`.
- mapped types, which go through keys: `{ [Key in keyof T]: boolean }`
- template literal types, which describe a text: `` `row ${number}` ``
- brands, as in 09_types/04_branded_types

Each of them has a price: a longer message when something is wrong, a slower
check, and a type that the next reader has to work out. So ask three
questions first:

1. Which mistake does the type stop, and has anyone made it? If you cannot
   name one, write the plain type.
2. Does the compiler know the value? It knows what is written in the code. It
   knows nothing about a form, a request or a row from the database. Check
   those once at run time, and let the type carry the result.
3. What does a caller read after a mistake? If the message does not say what
   to change, a simpler type with a good error at run time helps more.

In exercises 03 to 05 a type went too far, and the plain version wins. The
`PREDICT.md` of exercises 01 to 05, 07 and 08 comes back to the same question:
is the type worth it?

Exercises 01 to 05, 07, 08, 10 and 11 have a `PREDICT.md`: write your
answers under its questions before the runner will test them. Exercise 09
has a `TRIAGE.md` with short pieces of code: say of each whether it is fine,
broken, or depends on something you cannot see. Exercise 10 is a puzzle: one
sentence says what must hold, and the design is yours. Exercises 08
and 11 grow in stages: the next tests appear once the first ones pass. Exercise
12 lists calls that have to compile and calls that must not, and how you write
the types is up to you.
