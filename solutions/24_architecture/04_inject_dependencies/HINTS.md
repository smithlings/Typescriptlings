Hints for this exercise, from far to near. Take one at a time.

## Count the instances

The user store and the mailer are created once, when the module loads.
Every SignupService uses those two, including the real SMTP mailer.

## The test brings its own

The tests construct SignupService with { users, mailer }. The class has no
constructor that takes them.

## Fields instead of module constants

Add a constructor that takes the two dependencies, typed as UserStore and
Mailer, and keeps them in private fields. Use the fields in signup and
delete the module-level instances and their imports.
