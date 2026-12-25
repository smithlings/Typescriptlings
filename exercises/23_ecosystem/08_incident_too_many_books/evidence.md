# SHOP-88: what we collected

## The desk

"I opened The C++ Programming Language and two other books, clicked on all their topics, and
counted. The shop has 5,480 books."

| Topic       | Books shown | Books we have |
| ----------- | ----------- | ------------- |
| C++         | 4,913       | 31            |
| C#          | 4,913       | 9             |
| Sinn & Form | 268         | 57            |
| Jazz        | 143         | 143           |
| Bauhaus     | 88          | 88            |

"Then I typed C++ into the box at the top, and it was right: 31 books. I went to the
second page, and it was the whole shop again."

## The colleague

"On Tuesday night the index was built again, because 212 books had come in. The new book pages went
online on Wednesday morning, and the first complaint came an hour later. The tests of
catalog.ts are green. I have also asked the catalog itself, on the server, for all five topics,
and each time it finds exactly the books that we have."

From the server's log, while the desk was clicking:

```
10:12:03 GET /books/1182 200
10:12:09 GET /search?q=C++&page=1 200
10:12:31 GET /search?q=Jazz&page=1 200
10:13:40 GET /search?q=C 200
10:14:02 GET /search?q=Sinn%20&%20Form&page=1 200
10:16:20 GET /search?q=C%2B%2B 200
10:16:31 GET /search?q=C++&page=2 200
```
