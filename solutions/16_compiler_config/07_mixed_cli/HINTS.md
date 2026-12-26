Hints for this exercise, from far to near. Take one at a time.

## Two errors, two exercises

The compiler refuses the enum (exercise 02) and the use of argv[0]
(exercise 01). The test with no arguments shows what goes wrong at runtime.

## The exit codes

Replace the enum with an as const object of the three codes and a type of
the same name, built from its values.

## The missing command

argv[0] is undefined when no command was given. Answer that case with the
usage and the usage exit code before you call any method on the command.
