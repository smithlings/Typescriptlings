# Predict before you run

Read theme.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Take the type `` `${number}px` ``. Which of these fit: "12px", "px", "12", "12 px", "1e3px", "-4px"?

"12px", "12 px", "1e3px" and "-4px" fit. "px" and "12" do not. `${number}` takes nearly every text that JavaScript
can turn into a number, and that includes a space, an exponent and a minus. So the
type finds a forgotten unit, but it does not make sure that a browser understands the text.

## What does this type do for the theme file?

Nothing. `JSON.parse` returns `any`, and then every promise is believed. The compiler never sees
the file. A check has to run, and it can be as strict as you like.

## Is such a type worth it? Say what the plain version would cost here, and what the message tells a colleague.

Here it is, because it is one line and the mistake has happened. She reads "Type '"12"' is not assignable to
type '`${number}px` | `${number}rem`'" and sees both units that would do.

There is something plainer still. If the builder knew only px, we would write `gap: number` and add the
"px" in `css`. Then nobody can forget a unit, and no pattern is needed. The pattern pays when
there are several units and people write the texts by hand. With twenty units and `calc(...)` we would go
back to `string` and check it at run time.

## Ready? Write yes below once your answers are final.

yes
