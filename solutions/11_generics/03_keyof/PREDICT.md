# Predict before you run

Read pluck.ts and pluck.test.ts, then write your answer under each
question and save. The runner does not run the tests until every question
has an answer. It keeps your first answers, so you can compare them with
what the tests show.

## As shipped, what type does TypeScript give pluck(invoices, "totalCents")?

(string | number)[], not number[]. key is typed keyof T, so the return
type T[keyof T][] is the type of any field of an invoice, and the literal
"totalCents" the caller passed is forgotten. That is why
`const totals: number[]` does not compile.

## As shipped, does pluck(invoices, "total") compile?

No. keyof T already limits key to "id" | "totalCents", so the
@ts-expect-error line has its error and passes. Only the result type is
wrong.

## Ready? Write yes below once your answers are final.

yes
