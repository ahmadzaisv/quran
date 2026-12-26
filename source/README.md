# Source of the app

`app/` is what a person edits (plain JavaScript, texts in Pashto), `kit/build.py` turns it into the website on the branch `gh-pages`,
`kit/i18n/` holds the English, Dari and Urdu texts, and `voice/` holds the texts and scripts of the guide voices.
The large files (fonts, pages, Quran data, sounds) are the ones on `gh-pages`. Paths in the scripts start with `/home/claude/`; change them to your own folder.

`ps/` holds our own Pashto translations of the hadiths and the scripts that put them into the app; `ps/NEXT.md` says how the rest is done.
