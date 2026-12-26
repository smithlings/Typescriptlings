04_functions/02_options_object

At a call, `false, true` does not say what is switched on, and the compiler
cannot help, because every order of two booleans has the right types. With
an options object the call says `{ incremental: true }`, and a reviewer can
see it too.
