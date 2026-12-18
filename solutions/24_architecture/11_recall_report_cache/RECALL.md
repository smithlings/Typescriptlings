07_maps_sets/05_object_keys

The cache sat in the right layer and was filled correctly, but it was
keyed by the query object. Each request built a fresh object with the same
tenant and month, which a Map treats as a new key, so every lookup missed.
A string key made from the two fields makes equal queries hit.
