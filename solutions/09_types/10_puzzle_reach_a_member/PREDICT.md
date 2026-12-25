# Predict before you run

Read club.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which combinations of email and phone are there, and which of them does the shipped type allow?

Only an email, only a phone number, both, and neither. The shipped type allows all
four. Each field says for itself that it can be missing, so both can be missing at
once, and no field knows about the other one.

## What is your first idea for the type? Try it in your head: which of join with an email, join with both, and reading the phone number in callList would give you trouble?

Many people start with "one shape with an email, or one with a phone number". Both
calls of join work with it, also the one with both. The trouble comes later: in
callList, member.phone is an error, because one of the two shapes has no such field.
That is not quite a dead end. Give the first shape a phone number that can be missing,
and let the second one say that its email is never there. Then all of it works, and
in reach "no email" means "there is a phone number". The real dead end is to go back
to two optional fields and a check in join. Then a call with neither compiles, and
somebody finds out when it runs.

## Somebody writes `if (form.email || form.phone) join(form)`. The check is right. Will your join accept the form?

No. After the check you know that one of the two is there, but the compiler does
not keep "one of the two". It looks at the form's type, and there both fields can
still be missing. What it does keep is a check on one value: after
`if (email)`, the email is a text. So build the member from the checked texts.

## Is such a type worth it? Say what two optional fields and a check would cost here, and when you would choose them.

Here it is. The plain version is shorter and everybody reads it at once. Its price is paid in
`reach` and in every function like it: each one has to say what happens with a member who has
neither, and "" is what stood there in November. With the type, that case is gone.

We would choose the plain version when the rule is not firm, for example if the club
starts to take children who are reached through a parent. We would choose it too when only one
function ever looks at the two fields.

To `join({ name: "Noor" })` the compiler says "Property 'phone' is missing". A colleague
understands that, but it is only half of the truth, because an email would do as well.

## Ready? Write yes below once your answers are final.

yes
