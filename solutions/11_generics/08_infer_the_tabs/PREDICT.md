# Predict before you run

Read tabs.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## In `tabs([{ id: "sound", label: "Sound" }], "display")`, who could notice the wrong start, and when? And who notices it when the list comes from a file?

In the first call everything is written in the code, so the compiler can notice it before anything
runs. A list from a file is only known when the program reads it. Then the type can say no more
than "text", and `tabs` has to look for the id itself.

## Is such a type worth it? Say what `start: string` and a RangeError would cost here, and when you would choose them.

Here it is, but only just. The run-time check is needed in any case, for the list from the file.
With `start: string` alone, a renamed tab is found when somebody opens the page, and that can
be a customer. The type finds it while you type, and it costs one type parameter and
one `NoInfer`.

We would choose the plain version if every list came from a file, because the type would
then never refuse anything. The same goes for one small page where the list and its two calls
stand below each other.

## A colleague writes "display" for a tab that is called "light". What does she read?

"Argument of type '"display"' is not assignable to parameter of type '"light" | "sound"'". That
is a good message: it shows her word, and every word that would be right. The editor even
offers them before she makes the mistake. So this type also pays on days without a mistake.

## Ready? Write yes below once your answers are final.

yes
