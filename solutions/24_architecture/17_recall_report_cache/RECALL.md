07_maps_sets/05_object_keys

A Map compares objects by identity and not by their fields. A cache with
this mistake still gives correct answers, so no test of the results fails.
It is only slow, and it grows with each request. A string made from the
tenant and the month is a key that can be equal.
