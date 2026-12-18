The notes page gets a form. POST /notes takes a "text" field:

- An empty text (after trimming) shows the list again, with status 422
  and `<p class="error">write something first</p>` after the list.
- Otherwise the note is added, a cookie `flash=added` (HttpOnly, Path /)
  is set, and the browser is sent with 303 See Other to the new note,
  /notes/{id}.

The other pages answer as before.
