Hints for this exercise, from far to near. Take one at a time.

## Read both errors

RouteName accepts "dashbord", and routes[name] may be undefined. Both say
the compiler no longer knows which keys routes has.

## The cast widened it

`as Record<string, Route>` replaced the object's own type with a type
whose keys are any string. keyof is then string.

## Check without widening

Use the operator that checks the object against Record<string, Route> but
leaves its type as the literal object.
