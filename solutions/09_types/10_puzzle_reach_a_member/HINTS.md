Hints for this exercise, from far to near. Take one at a time.

## Count before you write

A person has an email or not, and a phone number or not. Write down the four cases
and cross out the one that must not exist. Then look at your type. Does it
describe the three that are left, or all four? If your type is already "one of these
shapes" and `reach` does not compile, go on to the next hint.

## You have shapes, and reach complains

Look at the shape with only a phone number. It says nothing about an email. Then the
compiler does not let you read `member.email`, and "no email" does not tell it which shape it
has. So let every shape speak about both fields. A field can be there (`email: string`), it
can be missing (`phone?: string`), or it is never there (`email?: undefined`).

## What do you know about somebody without an email?

You know that there is a phone number, and `reach` needs exactly that. Write one shape
for "has an email" and one for "has no email", each with everything you know
about the phone number. 02_narrowing/04_discriminated_unions does the same with a `kind`.

## The form is refused although you checked it

A check on `form.email` tells the compiler something about that one field, and
nothing new about the whole form. So do not pass the form on. Take the texts out,
check them, and build a new object from what you have.
