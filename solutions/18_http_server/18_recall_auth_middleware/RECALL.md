10_errors/01_catch_unknown

JavaScript can throw any value, which is why a caught value has the type
unknown. A cast ends the complaint of the compiler and checks nothing. You
do not control what a library throws, so look at the value first, and use
String(err) for what is not an Error.
