# رنګه تجویدي قرآن کریم

د ۱۶ کرښو رنګه تجویدي مصحف، د شلو قاریانو روان تلاوت، پښتو معنا په غږ، ټکی په ټکی معنا، تشریح او انګلیسي معنا. ورسره لمونځ، اودس، د رسول الله ﷺ نسب، دعاګانې، د لمانځه وختونه، قبله او تسبیح.

A 16-line colour-coded tajweed mushaf in the browser: 20 reciters, spoken Pashto meaning, word-by-word Pashto, short tafsir and English with a Pashto and Dari dictionary under every word, plus prayer and wudu step by step (Hanafi), the Prophet's lineage, supplications, prayer times, qibla and a tasbih counter, all in Pashto. It can be added to a phone's home screen, and reading works offline after the first visit.

## Sources and credits

- **Recitations:** the reciters named in the app, streamed unchanged. Reading straight on plays whole surahs from [mp3quran.net](https://mp3quran.net) (with its ayah timings) or, if that fails, [quran.com](https://quran.com) / quranicaudio.com. Single ayahs come from [everyayah.com](https://everyayah.com), with the [Maqra](https://github.com/Abdalla-Eldoumani/maqra) mirror as a second address. For listening and study, not for sale.
- **Pashto narration** (guides, prayer, wudu, lineage, lessons; `audio/`): a computer voice made with [ElevenLabs](https://elevenlabs.io) (eleven_v4, voice "NK Pashto"), text by Claude. Not for commercial use.
- **Spoken duas:** the Arabic of the Hisn al-Muslim duas is read by a person and streamed unchanged from [hisnmuslim.com](https://www.hisnmuslim.com).
- **Pictures:** drawn for this app, people without faces.
- **Finding an ayah by voice:** [Tilawa](https://github.com/yazinsai/tilawa) (c) 2026 yazinsai, MIT, with [ONNX Runtime](https://onnxruntime.ai) (MIT). The model is fetched once from tilawa.dev and runs on the phone; no audio leaves it. Telemetry is not included.
- **Search text:** [Tanzil.net](https://tanzil.net) simple text, unchanged.
- **Tajweed lessons:** the riwayah of Hafs, checked against the rule corpus of [tajweed.quranpedia.net](https://tajweed.quranpedia.net). Example words are heard from al-Husary's teaching recording at everyayah.com.
- **Spoken Pashto meaning:** read by Omar Khatab (عمر خطاب), source [kabirstori.com](https://kabirstori.com/quran-sharif-pa-pakhto/), streamed from [Pushto Dictionary](https://pushtodictionary.com) ([Pashto Quran Open API](https://github.com/Aziz0346/pashto-quran-open-api)). Text read there: Qiyamuddin Kashaf.
- **Written meaning:** Rowwad Translation Center (Pashto 1.0.1, English 1.0.21) and Al-Mukhtasar in Pashto 1.0.0, from [QuranEnc.com](https://quranenc.com), unchanged.
- **Word times:** [cpfair/quran-align](https://github.com/cpfair/quran-align), CC BY 4.0.
- **English dictionary:** a tap on any word of the English translation or its notes shows its Pashto and Dari meaning, a short remark and other ayahs with the same word (5,679 entries). Written by Claude and not yet checked by a scholar.
- **Word-by-word Pashto:** prepared by Claude and not yet checked by a scholar. For the meaning of an ayah, rely on the written translation and tafsir.
- **Prayer, wudu and related rulings:** written in Pashto by Claude from two Hanafi texts, *Nur al-Idah* (al-Shurunbulali) and *Mukhtasar al-Quduri*, as published by [OpenITI](https://github.com/OpenITI). The Prophet's lineage: *Sahih al-Bukhari*. Arabic of the supplications: *Hisn al-Muslim* ([data](https://github.com/wafaaelmaandy/Hisn-Muslim-Json)). Not yet checked by a scholar.
- **Prayer times and qibla:** [adhan-js](https://github.com/batoulapps/adhan-js), MIT.
- **Fonts:** Vazirmatn (`fonts/OFL.txt`) and Amiri (`fonts/OFL-Amiri.txt`), SIL Open Font License.
