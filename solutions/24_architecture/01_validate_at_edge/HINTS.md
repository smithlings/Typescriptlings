Hints for this exercise, from far to near. Take one at a time.

## Follow a bad body

createTodo hands the body straight to the service. The service casts it,
checks one field badly, and throws for some bodies and stores others.

## The checking code already exists

handler.ts has a function that turns an unknown body into a NewTodo or an
error. Nothing calls it.

## Parse in the handler, type the service

Call the parser in createTodo and answer 400 with its error when it
fails. Then change TodoService.create in service.ts to take a NewTodo, and
drop its cast and its own check.
