Hints for this exercise, from far to near. Take one at a time.

## Where does the 500 come from?

A taken slug reaches onError as a DriverError. onError knows only
ConflictError, so it logs the error and answers 500.

## Only one layer may know both

The repository is the one file that imports the driver. It is where a
driver error can become an error the rest of the app understands.

## Catch, translate one code, rethrow the rest

In insert, catch the error. For a DriverError with the UNIQUE_VIOLATION
code, throw a ConflictError with the message the test expects and the
driver error as its cause. Throw anything else as it is.
