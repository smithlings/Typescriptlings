10_errors/01_catch_unknown

The middleware cast the caught value to Error and read its message. The
identity library threw a plain string for revoked tokens, so the message
was undefined, JSON.stringify dropped the key, and the client got a 401
with an empty body instead of the reason. Narrowing err first, and using
String for anything that is not an Error, keeps every reason.
