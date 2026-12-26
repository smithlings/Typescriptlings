Hints for this exercise, from far to near. Take one at a time.

## Count before you design

How many kinds of call are allowed? Write each one down as a pair: this channel with this message.
The type has to say no more than that list, and no less.

## The last line of the list

The channel there is "sms or mail", and nobody knows which. A type that has one rule for the
channel and another for the message lets that call through, also when the message is looked up by
the channel: for "sms or mail" it finds "the message of an SMS or of a mail". The two arguments have
to be checked together, as one pair.

## Two plain tools

25_library_design has a function with several signatures above one body. The compiler tries them one
after the other, and a call has to fit one of them completely. The other tool is a union of tuples,
`[channel: "a", message: A] | [channel: "b", message: B]`, as the type of all arguments: `...[channel,
message]: Call`. Take the one that you would rather read in a year.
