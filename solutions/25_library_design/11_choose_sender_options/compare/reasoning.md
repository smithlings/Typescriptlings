{a} copes better here. Its settings are a frozen plain object, so a new
setting is one line in the interface and one in the object, and
`JSON.stringify` already sees every field. {b} needs a field, a constructor
line and a getter for `headers`, and then a `toJSON` method, because
private fields are invisible to `JSON.stringify`; a `toJSON` that someone
forgets to update next time drops a setting silently.

{b} would win if the settings grew rules that tie fields together (a
timeout that must stay under the retry budget, a URL that must be https
unless a test flag is set), or if callers passed `SenderConfig` around and
needed `instanceof` to know it was already validated. A class is a good
home for invariants; a plain object is a good home for data.
