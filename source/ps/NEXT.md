# Pashto for every hadith: how the work goes on

The six books hold 34,095 hadiths. No complete, trusted Pashto translation exists as digital text, so the missing ones are translated here from the Arabic, the best known book first (Bukhari, then Muslim, Abu Dawud, Tirmidhi, Nasa'i, Ibn Majah).

1. `bash source/ps/setup.sh <clone of the repository>` (branch `app` holds this folder; the site is branch `gh-pages`). It ends with how many are left.
2. `cd /home/claude/ps && python3 next.py 3500` prints the next hadiths, one per line: `book part place|Arabic`.
3. Write the Pashto of all of them to the file that its last line names (`out/<name>.rows`), one per line: `book part place|K text`. K says how the sentence begins (the script writes the teller and the opening):
   - `R` the Prophet's own words, without quotation marks: → له … څخه روایت دی چې رسول الله ﷺ وفرمایل: «text»
   - `S` what the Prophet did: → … چې رسول الله ﷺ text
   - `N` anything else told by the companion, from after his name on: → له … څخه روایت دی: text ("وایي" is added before ما/موږ/زه)
   - `F` the whole text written by you, with its teller. Needed for every line marked `[F]`, and where something is told before the companion speaks.
   Chains of names before the companion and remarks of the collector after the hadith are left out.
4. `python3 apply.py write && python3 lint.py`: look at every line that begins with LOOK and at what lint names, and correct it. (`لك`, `مُضَر` and other marked names inside lint's list are fine.)
5. Read the new texts once more against the Arabic: nothing added, nothing missing, no word of the Prophet changed.
6. `bash finish.sh` pushes both branches. If time is left, go on with 2.

## How the Pashto is written
- Exact first: every clause of the Arabic is there. A word that is needed to understand stands in (round brackets). No opinion, no ruling, no school of law.
- Plain, flowing, correct Pashto as a person writes it: وایي, ویې فرمایل, روایت دی, څخه, ځکه چې, هېڅ, ډېر, پېغمبر → پیغمبر, کېږي, شوی/شوې by gender, ښځې, نارینه وو, مریی/مریي, دریو, درېیم. Only Pashto letters (ک ی ي ې ۍ ئ), never ك ى ة.
- ای before a call: ای د الله رسوله! · ﷺ after رسول الله (also where the Arabic says النبي) · companions in the short form of `names.txt`.
- Verses of the Quran and prayers: the Arabic with its marks in ﴿ ﴾ or « », then the meaning in brackets.
- Words of the trade get a short explanation in brackets at first sight in a hadith: محاقله, مزابنه, عمری, شغار, نجش, لحد …
- Speech stands in « », and every bracket is closed.
- The texts are marked in the app as translated by Claude (AI) and not yet checked by a scholar. That label stays.
