# boubakikid

[![npm version](https://img.shields.io/npm/v/boubakikid)](https://www.npmjs.com/package/boubakikid)
[![license](https://img.shields.io/npm/l/boubakikid)](https://github.com/howells/boubakikid/blob/main/LICENSE)

Short random IDs that look round. The alphabet is lowercase letters and digits, without the spiky letters k, v, w, x and z.

```
s52n6ayelpaiy   boubakikid
z4kwtowy6ju5j   all of a–z and 0–9
```

[See it move](https://boubakikid.vercel.app).

## Install

```bash
npm install boubakikid
```

## Usage

```typescript
import { id, shortId, tinyId, createId } from "boubakikid";

id();       // "gusblno3edtqd"  (13 characters, ~64 bits)
shortId();  // "m8pur2oma"      (9 characters, ~45 bits)
tinyId();   // "g4e8scq"        (7 characters, ~35 bits)

// Any other length
const token = createId(21);
token();    // "giq24o5trjsc88h7lbeaq"  (~104 bits)
```

It works in Node and in browsers, and ships with TypeScript types. `require("boubakikid")` needs Node 20.19+ or 22.12+, because nanoid 5 is an ES module.

## Which length to use

Every ID is random, so repeats are possible. This is how many you can make before the chance of any repeat reaches the level shown:

| | 1 in a million | 1 in 100 | Use it for |
| --- | --- | --- | --- |
| `tinyId()` | 230 | 23,000 | Small sets, with a uniqueness check |
| `shortId()` | 7,200 | 720,000 | Public slugs and short codes, with a uniqueness check |
| `id()` | 6.9 million | 700 million | Database records and file keys |

A uniqueness check means a unique index in your database, and a retry if the insert fails.

Don't use `tinyId()` or `shortId()` as the only thing protecting a private link. With a million live links, someone guessing at random would find one after about 27,000 tries with `tinyId()`, or 26 million with `shortId()`. Use `createId(21)` for anything secret.

## Alphabet

```
0123456789abcdefghijlmnopqrstuy
```

31 characters, ~4.95 bits each. Two things to know:

- It includes 0 and o, and 1 and l, which are easy to mix up. These IDs suit links and screens better than reading aloud or retyping.
- There is no profanity filter. About 1 in 3,000 `id()` values contains a word of four or more letters from a [common English blocklist](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words).

## Why round letters

The name comes from the [bouba/kiki effect](https://en.wikipedia.org/wiki/Bouba/kiki_effect): people tend to match "bouba" with a round shape and "kiki" with a spiky one. Among people who can read, [much of that comes from the shapes of the letters](https://doi.org/10.1007/s00426-015-0709-2). Separate studies found that people [prefer curved objects to sharp ones](https://doi.org/10.1111/j.1467-9280.2006.01759.x) and [like rounder typefaces more](https://doi.org/10.1177/2041669515593040). None of them tested IDs. That part is taste.

## Alternatives

- [nanoid](https://github.com/ai/nanoid) does the random generation here. boubakikid is its `customAlphabet` with an alphabet and three lengths already chosen. If you already use nanoid, you can pass it the alphabet above.
- [Sqids](https://sqids.org) turns numbers into short IDs and back, and avoids common profanity. Choose it if you already have a numeric key.
- [cuid2](https://github.com/paralleldrive/cuid2) makes longer IDs (24 characters by default) and mixes in several sources of randomness. Choose it if many machines create IDs and looks don't matter.

## License

MIT
