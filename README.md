# boubakikid

[![npm version](https://img.shields.io/npm/v/boubakikid)](https://www.npmjs.com/package/boubakikid) [![license](https://img.shields.io/npm/l/boubakikid)](https://github.com/howells/boubakikid/blob/main/LICENSE)

Short random IDs that look round. The alphabet is lowercase letters and digits, without the spiky and straight ones.

```
o9anruc9p5mr6o   boubakikid
vezl8237ni6d6f   all of a–z and 0–9
```

[See it move](https://boubakikid.vercel.app).

## Install

```bash
npm install boubakikid
```

## Usage

```typescript
import { id, shortId, tinyId, createId } from "boubakikid";

id(); // "ohstnp6rutsu8f" (14 characters, ~64 bits)
shortId(); // "u3to6spt8n" (10 characters, ~46 bits)
tinyId(); // "j3heeta6" (8 characters, ~37 bits)

// Any other length
const token = createId(21);
token(); // "23raouhq65fe3ppdfnp9s" (~96 bits)
```

It works in Node and in browsers, and ships with TypeScript types. `require("boubakikid")` needs Node 20.19+ or 22.12+, because nanoid 5 is an ES module.

## Which length to use

Every ID is random, so repeats are possible. This is how many you can make before the chance of any repeat reaches the level shown:

|  | 1 in a million | 1 in 100 | Use it for |
| --- | --- | --- | --- |
| `tinyId()` | 460 | 46,000 | Small sets, with a uniqueness check |
| `shortId()` | 11,000 | 1.1 million | Public slugs and short codes, with a uniqueness check |
| `id()` | 6.4 million | 650 million | Database records and file keys |

A uniqueness check means a unique index in your database, and a retry if the insert fails.

Don't use `tinyId()` or `shortId()` as the only thing protecting a private link. With a million live links, someone guessing at random would find one after about 110,000 tries with `tinyId()`, or 63 million with `shortId()`. Use `createId(21)` for anything secret.

## Alphabet

```
235689abcdefghjmnopqrstu
```

24 characters, ~4.58 bits each. It leaves out k, v, w, x, y, z, 4 and 7 because they are spiky, and 1, i and l because they are straight and easy to mix up. 0 goes because it looks like o.

There is no profanity filter. About 1 in 1,800 `id()` values contains a word of four or more letters from a [common English blocklist](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words).

## Why round letters

The name comes from the [bouba/kiki effect](https://en.wikipedia.org/wiki/Bouba/kiki_effect): people tend to match "bouba" with a round shape and "kiki" with a spiky one. Among people who can read, [much of that comes from the shapes of the letters](https://doi.org/10.1007/s00426-015-0709-2). Separate studies found that people [prefer curved objects to sharp ones](https://doi.org/10.1111/j.1467-9280.2006.01759.x) and [like rounder typefaces more](https://doi.org/10.1177/2041669515593040). None of them tested IDs. That part is taste.

## Alternatives

- [nanoid](https://github.com/ai/nanoid) does the random generation here. boubakikid is its `customAlphabet` with an alphabet and three lengths already chosen. If you already use nanoid, you can pass it the alphabet above.
- [Sqids](https://sqids.org) turns numbers into short IDs and back, and avoids common profanity. Choose it if you already have a numeric key.
- [cuid2](https://github.com/paralleldrive/cuid2) makes longer IDs (24 characters by default) and mixes in several sources of randomness. Choose it if many machines create IDs and looks don't matter.

## Upgrading from 1.x

2.0 drops 0, 1, 4, 7, i, l and y, and each ID is one character longer. The functions are the same, and the new characters are all in the old alphabet. Before you upgrade, check for:

- **Lengths:** any column, validation rule or route that expects exactly 13, 9 or 7 characters. To keep a length, use `createId`, for example `createId(7)`.
- **`ALPHABET`:** any code that uses it to validate stored IDs or to derive an ID from a hash. Old IDs contain characters the new alphabet leaves out, so keep the 1.x alphabet there: `0123456789abcdefghijlmnopqrstuy`.

## License

MIT
