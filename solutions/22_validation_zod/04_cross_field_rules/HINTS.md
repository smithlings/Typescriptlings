Hints for this exercise, from far to near. Take one at a time.

## Where did the errors go?

Both rules fail as they should, but fieldErrors has no endsAt and no guests.
The messages were recorded against the object as a whole. One of the options
of refine, next to message, says where an error belongs.

## One rule, many errors

A refine has a single message. To name every guest who is listed twice you
need one error for each, so that rule has to be a superRefine that adds them
in a loop. In refine and in addIssue the option for the field is `path`, a
list with the name of the field in it.

## Once per guest

Three times "ada" is still one message. Collect the names that appear again
in a Set before you add errors.

## A start that is not a date

Date.parse gives NaN for it, and every comparison with NaN is false. So "is
after" fails for a date that cannot be compared. Ask the question the other
way round, or leave the rule out when either date is invalid.
