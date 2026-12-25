# Predict before you run

Read pluck.ts and pluck.test.ts, then write your answer under each
question and save. The runner does not run the tests until every question
has an answer. It keeps your first answers, so you can compare them with
what the tests show.

## As shipped, what type does TypeScript give pluck(invoices, "totalCents")?

It gives (string | number)[], and not number[]. T[keyof T] means "the type
of any field", and an invoice has a string and a number. The caller named
"totalCents", but the signature does not keep which key it was. That is why
the test file did not compile.

## As shipped, does pluck(invoices, "total") compile?

No, it does not compile as shipped either. `keyof T` allows only "id" and
"totalCents", so a wrong field was refused from the start. Only the type of
the result was too wide.

## Ready? Write yes below once your answers are final.

yes
