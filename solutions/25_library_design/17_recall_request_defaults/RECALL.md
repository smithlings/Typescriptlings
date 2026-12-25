06_objects_classes/02_readonly

When you get an object, you get the one of the caller, and not a copy. A
library should build a new request with new headers. `readonly` on the
fields of the parameter makes the compiler refuse such writes, and it tells
the caller that the object is safe.
