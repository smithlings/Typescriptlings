Hints for this exercise, from far to near. Take one at a time.

## Where to stop it

`createApp` parses the query, checks it against the schema and runs it. Your check needs a parsed
query, and it has to come before the first resolver. It throws a `GraphQLError` with the message;
the `catch` below makes an answer of it.

## A function that calls itself

A field can have a selection set, and the fields in there can have one too. Write a function that
gets a selection set and a number: how many times all of this is needed. It starts with 1. For
each field it adds that number to the cost, and then it calls itself for the selection set of
the field. For which fields is the number 10 times as large there?

## Fragments

An inline fragment costs nothing itself, and its selection set counts with the same number. A
`FragmentSpread` has only a name. The selection set is in `document.definitions`, in the entry
whose `kind` is `"FragmentDefinition"` and whose `name.value` is the same. Collect those in a
`Map` before you start. The query itself has the kind `"OperationDefinition"`.

## Millions of fields in a small text

If a fragment uses the next one twice, and that one does the same, 21 of them stand for millions
of fields. When does your function know that the query is too expensive? It can throw at that
moment, in the middle of the count. Adding everything up first and comparing at the end is too late.
