04_functions/04_this_binding

`this` is decided by the call, and not by the place where the method was
written. Here the error did not stop the program: Promise.allSettled did its
job and reported each TypeError as a failed recipient. So it looked as if
all the addresses were bad.
