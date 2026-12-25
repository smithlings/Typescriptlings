Hints for this exercise, from far to near. Take one at a time.

## Read the failure reasons

The first test prints the error for every failed send. It is not a mail
server error: it is a TypeError from inside Mailer.send.

## Who is this inside send?

send reads this.#transport. The error says this is not a Mailer at that
moment. Look at how send is handed to the code that calls it.

## Call it on the mailer

A method passed along on its own forgets the object it came from. Make
sure every send is called on mailer, either at the call site or by making
send keep its object in the class.
