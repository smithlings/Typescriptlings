# Predict before you run

Read payments.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## `Omit<Payment, "id">` takes one field away from three shapes. Which fields do you expect to be left, and what will the compiler say to a card payment without a card number?

Many people expect three shapes without an id. What is left is one shape with `kind` and `cents`,
because `Omit` asks for the keys of the whole type first, and those are the only ones that
all three have. So a card payment without a card number is fine for the compiler.

## Is a type like `New<T>` worth it? Say what three types written by hand would cost here, and when you would choose them. The three questions in the README of this chapter help.

Here it is, but only just. The mistake is real: it happened on Monday. By hand you write three
more shapes and keep them in step. If somebody adds a field to `Payment` and forgets the other
list, nothing complains, and the new field gets lost.

We would write them by hand when a new payment differs in more than the id, for example when the
customer sends a card token and we store a card number. For a type that is only one
shape, plain `Omit` is right, and `New` would be a riddle without a reason.

## A colleague makes a `Batch` of names that have no id. What does she read as shipped, and what should she read?

As shipped, her object "is not assignable to type 'never'", and nobody says why. With
`Batch<T extends { id: string }>` she reads "Property 'id' is missing in type '{ name: string; }'", at the place where she wrote the
type. Both refuse the same things. So use a question in a type only when you need its
answer, and a constraint when you only want to refuse something.

For a card without a number the message of `New` is long, but its last line is good: "Property 'cardNumber'
is missing".

## Ready? Write yes below once your answers are final.

yes
