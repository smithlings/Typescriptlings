Hints for this exercise, from far to near. Take one at a time.

## Two failing kinds of request

A missing note comes back as a logged 500, and bad texts are accepted.
They live in onError and in parseText.

## onError

NotFoundError is expected. Answer it with 404 and its message before
the generic branch, without logging it (exercise 04).

## parseText

After trimming, reject an empty text, and count characters as a person
does: the Segmenter in the file splits text into graphemes. Return
undefined for 500 or more.
