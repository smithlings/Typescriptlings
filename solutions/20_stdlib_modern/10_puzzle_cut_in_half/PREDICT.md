# Predict before you run

Read csv.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Take the line `"Zoé ""Zo"" Bell",Hull` with \r\n at its end. Write down four places where a cut would hurt, and what goes wrong at each.

Inside the é, because it has two bytes, and each half alone becomes a � mark. Between the two
quotes of a pair, because the first alone looks like the end of the field. Between \r and
\n, where half a line end is left over. And at any other place, because half
a line looks like a whole one, or the comma after the cut looks as if it stood outside the
quotes.

## What is the least you have to remember from one piece to the next?

Half a letter, the fields of the line so far, the text of the field so far, and where you are:
outside quotes, inside, or just after a quote that could be the first of two. The other
way is to keep all text after the last whole line and begin again from there when the
next piece comes. Then the half letter and that text are enough, but you have to know what
a whole line is, and a \n in quotes does not end one.

## Which part of your plan could you test with a plain string, without bytes and without waiting?

All that knows about quotes, commas and lines. It takes text and gives back lines. What is left for
the async part is small: bytes to text, and passing on what the other part found. When the
rules live inside the `for await`, every question about a quote needs a stream to
answer it.

## Ready? Write yes below once your answers are final.

yes
