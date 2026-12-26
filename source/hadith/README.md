# The six books of hadith

`build.py` writes `data/h/` for the app. It needs, in `src/`:
- `package/data/hadith.db` from the npm package `hadith-collections` 1.0.0 (text, chapters, English and links of Sunnah.com),
- `fz-<ara|eng|urd>-<book>.json` from github.com/fawazahmed0/hadith-api (Urdu, gradings) and its `info.json` in `/tmp`,
- a clone of github.com/mhashim6/Open-Hadith-Data, an independent copy of the Arabic.

`check.py` compares the Arabic with both copies, by runs of three words. `align.py` finds each hadith in the second set by its own words, not by its number.
`build.py` then follows the Urdu text by text (its numbers slip by one in parts of Muslim) and leaves out a translation that speaks of something else,
and leaves out a grading where two copies of the same scholar's grading contradict each other.
