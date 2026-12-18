Hints for this exercise, from far to near. Take one at a time.

## Read the failing output, not the view first

The page shows `&amp;amp;` where it should show `&amp;`. Something escaped
the title twice. List every place a title passes through on its way from
the form to the page.

## Which layer escaped it?

views.ts escapes, as it should: html`...` escapes every value at output.
Check whether the title reached the view still as the user typed it. Look
at what the database holds.

## Escape at output, store what was typed

The data should be stored as the text the user typed; only the HTML view
knows it needs HTML escaping (a JSON API or a plain-text email would need
something else). Remove the step that changes the text on the way in.
