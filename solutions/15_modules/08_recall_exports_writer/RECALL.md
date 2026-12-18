08_json/05_undefined_vs_null

Node blocks a subpath when its "exports" entry is null. The script stored
undefined, which JSON.stringify leaves out, so the private folder had no
entry at all and the "./*" wildcard exported it. Only null survives the
trip through JSON.
