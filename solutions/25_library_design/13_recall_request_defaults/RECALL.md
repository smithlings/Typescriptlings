06_objects_classes/02_readonly

The client wrote its defaults into the caller's own request object and
handed the same object back. The caller reuses one base request for every
call, so the first call's request id stuck to every later one, and a
frozen request made the client throw. Marking the parameter's fields
readonly makes the compiler refuse those writes; the fix is to build a new
request with a fresh headers object.
