# Predict before you run

Read texts.ts, then write your answer under each question and save. The runner does not run the
tests until every question has an answer. It keeps your first answers, so you can compare them
with what the tests show.

## Which mistakes can happen between a call, a text and a file? Name four.

A call leaves a value out or misspells its name. A call asks for a text that does not exist. A
translator misspells the name of a place, or translates it, as in {vorname}. A file has no such
text yet, or leaves out a value, and the customer never learns how many seats there are.

## The compiler can take "Hello {name}!" apart and find `name`. Can it do that with a text from en.json?

No. It can when the text is written in the code. For a JSON file it knows only that `greeting`
is a `string`, also when you import the file directly. A type that reads the places from a
`string` finds none, and then `translate("en", "greeting")` without a value compiles.

## Who finds out about {vorname}, and when, if the program checks a text at the moment it is used?

A customer, or the log at night, and only once somebody opens that page in German. A check when
the program starts finds it before anybody comes. It can look at all files at once, because it
knows what the program wants.

So two checks meet at one list: the compiler compares the calls with it, and the start compares
the files with it.

## Ready? Write yes below once your answers are final.

yes
