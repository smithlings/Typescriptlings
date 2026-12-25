# Predict before you run

Read the ticket in board.ts, the code and evidence.md, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What do you think is wrong?

The program finds out which day it is when it starts, and never again. It was started on Friday, so
it showed Friday until it was started on Monday, and Monday from then on.

## Where in the code? Name every line that has to change.

`export const today` in day.ts. A module runs once, at its first import, and everybody who imports
it gets the value from then. `heading` and `films` in board.ts have the same fault: they are made
from `today` when board.ts loads. If only day.ts changes, those two still keep the day of the start.
`left` stands there too, and is right: it has to live as long as the program.

## A colleague says: "The server is in UTC and the cinema in Berlin, so it is the time zone." What in the log speaks against it?

On these days one hour lies between the two. That could make the screen wrong from midnight to one
o'clock, and never at ten in the morning, and never for two days. `dayOf` also asks for Berlin.

## Why did nobody see it before the cinema did?

Everybody who looks at a new version has just started it, so the day is always right. The fault
needs a program that runs past midnight, and no developer waits for that. With a new version every
day, the cinema would hardly have seen it either. That is why a restart each night is no repair: it
only makes the fault rare again, and it loses the seats, which are only in memory here.

## Ready? Write yes below once your answers are final.

yes
