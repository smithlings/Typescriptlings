Hints for this exercise, from far to near. Take one at a time.

## The cache is filled but never hit

Log the cache's size after each call: it grows by one on every page load,
even for the same report.

## What does the Map compare?

get looks for a key that is the same as the one given. Ask what "the same"
means for two objects built separately.

## Key by the contents

Build one string from the fields that make two queries equal, and use it as
the key for both get and set.
