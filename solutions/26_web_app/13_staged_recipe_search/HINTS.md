Hints for this exercise, from far to near. Take one at a time.

## Stage 1: where does the word live?

After a click on Search, the server answers with a new page. Where does it get the word from
that it puts into the box? There are several places, and each of them passes stage 1.

## Stage 2: one thing or two?

In stage 2 the page depends on a word and a diet. Look for a single value in your code that says
what somebody is looking for. The filter and the form can both start from it.
The word `checked` in the tag of a radio button, or `selected` in that of an `<option>`, says which one is chosen.

## Stage 3: what does a mail take along?

In stage 3 the friend has the address and nothing else: no form, no cookie. 17_http_client/03
has a tool that writes values into an address and reads them back.

## Stage 3: the same name twice

A box to tick is `<input type="checkbox" name="..." value="...">`, and with the word `checked` in the tag it is
ticked. Two boxes with the same `name` send this name twice. `c.req.query("name")` gives you only the
first one then. `c.req.queries("name")` gives you an array of all, or undefined when there is none.
