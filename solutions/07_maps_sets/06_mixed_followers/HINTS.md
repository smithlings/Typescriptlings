Hints for this exercise, from far to near. Take one at a time.

## Read both type errors

One says mutedBy is never read. The other says a group key can be
undefined, which Channel does not allow.

## Two set and map ideas

Muted users should be taken out of the followers before grouping. A user
with no saved setting reads as undefined from the settings Map.

## Close to the fix

Use a Set operation to remove mutedBy from the reach, and give the settings
lookup a fallback of "push" that only fires for a missing user.
