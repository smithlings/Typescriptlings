Hints for this exercise, from far to near. Take one at a time.

## Count the forms the loop knows

The loop understands --port with a separate value and --verbose. The tests
also send --port=9000, -p, -v and a misspelt flag.

## The parser in the import does all of them

parseArgs is already imported and unused. Each option gets a type, a short
letter and a default; positionals collects the file names.

## Strict mode, and strings in, numbers out

Turn strict mode on so an unknown flag throws with its own error code. A
string option's value is still a string, so keep the port check that
follows the loop.
