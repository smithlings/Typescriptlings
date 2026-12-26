# Predict before you run

Read the ticket in shop.ts, evidence.md and the code, then write your answer
under each question and save. The runner does not run the tests until every
question has an answer. It keeps your first answers, so you can compare them
with what the tests show.

## The desk clicks on C++. Write down the word at each station: in the link, in the server's log, in the route, and in the catalog. Where does it change?

In the link it is `/search?q=C++&page=1`, and the log has the same. The validator hands over `C`
with two spaces, because in a query a `+` stands for a space. `catalog.search` trims that, and
`C` is left. Nearly every book has a c in its title, its author or a topic.

With `C#` it changes earlier: the browser keeps everything from the `#` on for itself, and the
log shows `q=C`. In `Sinn & Form` the `&` ends the value, and the rest is a parameter called `
Form` that nobody reads.

## Where is the cause? The catalog, the route, a page or the link? And why was the box right at first and wrong on the second page?

In links.ts. It puts the word into the address as it is, and there `+`, `&`, `#` and `%` have a
meaning of their own (17_http_client/03). The browser sends the box as a form and writes
`C%2B%2B`. The link to the second page comes from links.ts again.

`URLSearchParams` writes each value so that the other side reads the same one. `encodeURI` does
not help, because it leaves `+`, `&` and `#` alone: it is made for an address that is already
right.

## Everything in evidence.md is true. Which part leads nowhere, and how can you tell? What would a repair in catalog.ts do?

The new index. It was built in the same week, but the catalog finds the right books when it gets
the right word, and the log shows that it does not get it. The new book pages came in the same
week too, and with them the first links with topics.

In the catalog it is too late. It gets `C` and cannot know what was behind it. Without the
`trim` it looks for a C with two spaces and finds nothing, and turning spaces into `+` breaks
every search with two words.

## Ready? Write yes below once your answers are final.

yes
