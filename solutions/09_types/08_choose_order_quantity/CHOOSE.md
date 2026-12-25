# Choose

Once your tests pass, the runner shows two versions of this module, A and
B. Both pass the same tests as yours. Read them, then answer below. Start
the first answer with A or B. There is no right answer and no score: what
you wrote first is kept, and the runner shows it next to what happened.

## Two things change. A colleague writes three gift sets into the code. And a second function, `reserve`, takes the plants of each line out of the stock. Which version do you change, A or B?

B, because now two functions can do harm with a wrong number, and its type asks for the check in
both.

## Which of the two changes speaks for the other version? One sentence.

The gift sets: in A the code says 12, and in B `toQuantity(12)` for a number that everybody can see
is fine.

## What would you do in a script of twenty lines, in a function of a public package, and with a number from a form that many modules use?

In the script one check, or none if I type the number myself. In the package a plain number and a
clear error. With the form a check where the number comes in, and a type of its own if
many modules hand it on.

## Ready? Write yes below once your answers are final.

yes
