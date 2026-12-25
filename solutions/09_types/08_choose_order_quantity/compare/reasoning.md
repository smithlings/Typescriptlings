The two changes pull in different directions.

The **gift sets** speak for {a}. A person writes the numbers and can see that 12 is fine. In {a}
the code says 12. In {b} it says `toQuantity(12)`, five times, and the call can never fail.

The **stock** speaks for {b}. In {a} there are two functions now that have to remember the
check, and if `reserve` forgets it, the code still compiles. Then minus 3 plants go out, and the
stock grows. In {b} nobody has to remember: `reserve` asks for a `Quantity`, and a number that
nobody checked does not fit. One gap stays: `quantity++` compiles, and the result still counts as
checked.

So count the functions that do harm with a wrong number. With one of them {a} is enough:
the check stands where the harm would happen. With each further one {b} gets better, because
the type says "somebody has checked this" on the way from the page to the last function.

What we would do elsewhere:

- **A small script.** A plain number. One `if` at the top when the number comes from
  outside, and nothing at all when you type it yourself.
- **A function that strangers call.** {a}. They write 20 and it works, and for 501 they read a
  sentence that says what is allowed. With {b} each of them has to find and import
  a second function first. The check has to run anyway, because some of them do not use
  TypeScript.
- **A number from a form.** Check it where it comes in, with either design. No type sees what a
  customer types. If it is used on the next line, stay with {a}. If it goes on
  through many modules, take {b}.

And the third idea, the list of all numbers? For 500 numbers it is a burden: a variable does not
fit after a comparison, only after a function that says `n is Quantity`. For a small list that
people type by hand, such as 1 to 12 columns in a page, it is the nicest of the three, because
the editor offers the numbers.
