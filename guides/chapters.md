# Chapters

You should have seen JavaScript's `const`, `===`, `&&`, `||`, `? :`, objects, arrays and arrow
functions such as `(n) => n + 1`. If not, read the first chapters of MDN's
[JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide).

The early chapters cover the basics of the language. The later ones are a first look at things
around it, such as async code, HTTP, databases and validation. You will need other sources for
the rest.

| Chapter               | A first look at                                                              |
| --------------------- | ---------------------------------------------------------------------------- |
| 01_basics             | variables, text, numbers, money in cents                                     |
| 02_narrowing          | `typeof`, missing values, unions                                             |
| 03_loops              | `for...of`, `entries()`, labels                                              |
| 04_functions          | defaults, options, closures, `this`                                          |
| 05_arrays             | copies, sorting, `reduce`                                                    |
| 06_objects_classes    | shapes, `readonly`, private fields                                           |
| 07_maps_sets          | `Map`, `Set`, grouping                                                       |
| 08_json               | parsing data you do not trust, dates, missing values                         |
| 09_types              | `unknown`, `satisfies`, branded ids                                          |
| 10_errors             | passing on, wrapping and handling errors                                     |
| 11_generics           | type parameters, constraints, `keyof`                                        |
| 12_promises           | `await`, `Promise.all`, forgotten promises                                   |
| 13_async_control      | cancelling, timeouts, limits on parallel work, one worker thread             |
| 14_testing            | writing tests that catch a broken copy                                       |
| 15_modules            | imports, `exports`, cycles                                                   |
| 16_compiler_config    | the compiler settings of this repo                                           |
| 17_http_client        | `fetch`, status codes, timeouts                                              |
| 18_http_server        | routes, middleware, shutdown, with `node:http` and Hono                      |
| 19_databases          | a little SQL, why a query gets slow, and changing a table that is in use     |
| 20_stdlib_modern      | a few newer parts of the platform, such as Temporal                          |
| 21_validation_arktype | checking data with arktype                                                   |
| 22_validation_zod     | checking data with zod                                                       |
| 23_ecosystem          | property tests, TypeBox, OpenAPI, some libraries you may meet                |
| 24_architecture       | where checks, settings and dependencies go; code for Node and the browser    |
| 25_library_design     | small APIs, options, not breaking callers                                    |
| 26_web_app            | escaping, forms, cookies, a file upload                                      |
| 27_idioms             | some habits from other languages, rewritten in TypeScript                    |
| 28_instinct           | predicting, shrinking a bug, refactoring in stages                           |
| 29_tooling            | bisect, profiles, lint settings, slow types, a little git                    |
| 30_type_level         | types that rule out a mistake, and when a plain one is better                |
| 31_beyond_rest        | a little GraphQL, gRPC and server-sent events, and when plain REST is enough |
| 32_latest             | some of what is new in Node 26 and TypeScript 7.1                            |
| 33_on_your_own        | three tasks with less help than the others                                   |

Chapters 10, 12 to 14, 16 and 18 to 33 each have a README with more background. 10_errors and
24 to 29 are about judgement: read their READMEs before you start them. 26_web_app writes some
of its security by hand so that you can see it, and its README names the library to use in real
code.

## A shorter route

These seven chapters are 64 exercises: `01_basics`, `02_narrowing`, `03_loops`, `05_arrays`,
`08_json`, `12_promises` and `17_http_client`. `watch` goes through all chapters in order, so
start the others with `run`, such as `npm run run -- 05_arrays/01`. They use a few things from
the chapters between them. This route is a suggestion and is untested.
