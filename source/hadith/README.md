# The six books of hadith

`build.py` writes `data/h/` for the app. It needs, in `src/`:
- `package/data/hadith.db` from the npm package `hadith-collections` 1.0.0 (text, chapters, English and links of Sunnah.com),
- `fz-<ara|eng|urd>-<book>.json` from github.com/fawazahmed0/hadith-api (Urdu, gradings) and its `info.json` in `/tmp`,
- a clone of github.com/mhashim6/Open-Hadith-Data, an independent copy of the Arabic.

`check.py` compares the Arabic with both copies, by runs of three words. `align.py` finds each hadith in the second set by its own words, not by its number.
`build.py` then follows the Urdu text by text (its numbers slip by one in parts of Muslim) and leaves out a translation that speaks of something else,
and leaves out a grading where two copies of the same scholar's grading contradict each other.

## Pashto and Dari

`enc.py`, `enc2.py`, `enc3.py`, `accept.py` and `enc4.py` write `data/h/enc/` from HadeethEnc.com (Pashto 1.46.0, Dari 1.30.0; a clone of github.com/Younes12345698/hadeethenc-mirror, whose texts were checked against the official Excel files in it).
The texts are written out letter for letter, as the terms of HadeethEnc.com ask. A translation is shown at a hadith of the six books only when the teller is the same and the Arabic says the same:
`enc.py` finds the candidates by runs of three words, `enc2.py` compares word by word from the teller on, exact matches are taken, and every other one that was taken was read by eye (`accept.py`).
