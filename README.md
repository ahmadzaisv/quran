# رنګه تجویدي قرآن کریم · Tajweed Quran

د ۱۶ کرښو رنګه تجویدي مصحف، شل قاریان، او معنا په څلورو ژبو: پښتو، دري، اردو او انګلیسي، په لیک او په غږ. ورسره تشریح، ټکی په ټکی معنا، لمونځ، اودس، تجوید، دعاګانې، د لمانځه وختونه، قبله، تسبیح او د ختم پلان.

A 16-line colour-coded tajweed mushaf for the browser and the phone. The whole app is in four languages: Pashto, Dari, Urdu and English.

- **Listen:** 20 reciters, whole surahs without a break, the spoken meaning after each ayah in any of the four languages, favourites, repeat, speed, sleep timer, and surahs kept on the phone for listening without internet.
- **Read with meaning:** a surah as one flowing page, the Arabic with up to three languages under it at once (Pashto and English from the start for Pashto readers), word by word and tafsir in four languages, and sound that recites and then reads the meaning in each language shown.
- **Marks:** one ribbon for recitation and one for the translation remember how far you have come and move ahead as you read; other ayahs and pages can be kept with a colour and a note. All of it stays on the phone.
- **Also:** a reading plan, an ayah for each day, sharing an ayah as a picture.
- **Editions of other countries:** the Madinah (Hafs), Warsh, Qalun, Duri and Shubah mushafs of the King Fahd Complex, each with reciters of the same reading and the mark on the ayah that is read.
- **59 more languages** for the written meaning, a Quran radio, a Hijri calendar, a prayer tracker and a zakat calculator.
- **Learn:** prayer and wudu step by step (Hanafi), twelve tajweed lessons, the Prophet's lineage, supplications, prayer times and qibla.

No accounts, no ads, no tracking: [privacy](https://ahmadzaisv.github.io/quran/privacy.html).

## Sources and credits

- **Mushafs of other countries:** pages of the [King Fahd Glorious Quran Printing Complex](https://qurancomplex.gov.sa), which allows free digital publishing; outlines and ayah places by way of [quran-svg](https://github.com/quran-ws/quran-svg) (CC BY 4.0), packed smaller for the phone with the shapes kept; ayah counts compared with [quran-data-kfgqpc](https://github.com/thetruetruth/quran-data-kfgqpc). The files are `data/ed/<edition>/<page>.gz`.
- **Meanings in 59 more languages:** unchanged, by way of [quran-api](https://github.com/fawazahmed0/quran-api), mostly from [QuranEnc.com](https://quranenc.com) and [Tanzil.net](https://tanzil.net); the translator and the source stand under each text. The files are `data/tr/<language>/<part>.json`.
- **Radio:** the stations of [mp3quran.net](https://mp3quran.net).
- **Recitations:** the reciters named in the app, streamed unchanged. Reading straight on plays whole surahs from [mp3quran.net](https://mp3quran.net) (with its ayah timings) or, if that fails, [quran.com](https://quran.com) / quranicaudio.com. Single ayahs come from [everyayah.com](https://everyayah.com), with the [Maqra](https://github.com/Abdalla-Eldoumani/maqra) mirror as a second address. For listening and study, not for sale.
- **The voice of the maker of this app** (`audio/me-*.mp3`; Pashto, Dari and English guides): made by a computer from his own recording, with his permission, with [kNN-VC](https://github.com/bshall/knn-vc) (MIT; WavLM and HiFi-GAN, the vocoder taught further with his recording). The readings below it are the source of the words and of the timing. This voice may not be used outside this app. The earlier voices can be chosen in the settings.
- **Pashto narration** (guides, prayer, wudu, lineage, lessons; `audio/`): a computer voice made with [ElevenLabs](https://elevenlabs.io) (eleven_v4, voice "NK Pashto"), text by Claude. Not for commercial use.
- **Spoken duas:** the Arabic of the Hisn al-Muslim duas is read by a person and streamed unchanged from [hisnmuslim.com](https://www.hisnmuslim.com).
- **English and Urdu narration** of the guides: a computer voice made with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), text by Claude.
- **Dari narration** of the guides: a computer voice made with [Musa](https://huggingface.co/mah92/Musa-FA_EN-Matcha-TTS-Model) (Matcha-TTS, CC0), its pronunciation moved towards Dari, text by Claude.
- **Spoken meanings:** English (Rowwad) and Persian (IslamHouse) recordings from [QuranEnc.com](https://quranenc.com); Urdu read by Shamshad Ali Khan (translation of Fateh Muhammad Jalandhry) from [everyayah.com](https://everyayah.com). Streamed unchanged.
- **Written Dari, Persian and Urdu meanings:** Mawlawi Muhammad Anwar Badakhshani (Dari) and IslamHouse / Rowwad (Persian) from [QuranEnc.com](https://quranenc.com); Fateh Muhammad Jalandhry (Urdu) from [Tanzil.net](https://tanzil.net); all by way of [quran-api](https://github.com/fawazahmed0/quran-api), unchanged.
- **Tafsir:** Al-Mukhtasar in English and Persian (Tafsir Center for Quranic Studies) and Tafsir Ibn Kathir in Urdu, by way of [tafsir_api](https://github.com/spa5k/tafsir_api) and [Quran-Data-JSON](https://github.com/meibassam/Quran-Data-JSON).
- **Word by word in English, Urdu and Persian:** [QuranWBW.com](https://quranwbw.com), as published by [QUL](https://qul.tarteel.ai).
- **Pictures:** drawn for this app, people without faces.
- **Finding an ayah by voice:** [Tilawa](https://github.com/yazinsai/tilawa) (c) 2026 yazinsai, MIT, with [ONNX Runtime](https://onnxruntime.ai) (MIT). The model is fetched once from tilawa.dev and runs on the phone; no audio leaves it. Telemetry is not included.
- **Hadith:** Arabic text, chapters and English translation of the six books from Sunnah.com, by way of [hadith-collections](https://www.npmjs.com/package/hadith-collections); Urdu translation and gradings from [hadith-api](https://github.com/fawazahmed0/hadith-api); Arabic compared with [Open-Hadith-Data](https://github.com/mhashim6/Open-Hadith-Data) (ODbL).
- **Hadith in Pashto, with meaning and lessons:** translated and written from the Arabic by Claude (AI) for this app, marked as such under each hadith, and not yet checked by a scholar. The files are `data/h/<book>/<part>-ps.json`, `data/h/enc/own-ps.json` and `data/h/enc/tell-ps.json`; corrections are welcome.
- **Hadith in Dari, with explanation and lessons, and the Arabic of the hadiths by subject:** [HadeethEnc.com](https://hadeethenc.com), Dari 1.30.0, unchanged.
- **Search text:** [Tanzil.net](https://tanzil.net) simple text, unchanged.
- **Tajweed lessons:** the riwayah of Hafs, checked against the rule corpus of [tajweed.quranpedia.net](https://tajweed.quranpedia.net). Example words are heard from al-Husary's teaching recording at everyayah.com.
- **Spoken Pashto meaning:** read by Omar Khatab (عمر خطاب), source [kabirstori.com](https://kabirstori.com/quran-sharif-pa-pakhto/), streamed from [Pushto Dictionary](https://pushtodictionary.com) ([Pashto Quran Open API](https://github.com/Aziz0346/pashto-quran-open-api)). Text read there: Qiyamuddin Kashaf.
- **Written meaning:** Rowwad Translation Center (Pashto 1.0.1, English 1.0.21) and Al-Mukhtasar in Pashto 1.0.0, from [QuranEnc.com](https://quranenc.com), unchanged.
- **Word times:** [cpfair/quran-align](https://github.com/cpfair/quran-align), CC BY 4.0.
- **English dictionary:** a tap on any word of the English translation or its notes shows its Pashto and Dari meaning, a short remark and other ayahs with the same word (5,679 entries). Written by Claude and not yet checked by a scholar.
- **Word-by-word Pashto:** prepared by Claude and not yet checked by a scholar. For the meaning of an ayah, rely on the written translation and tafsir.
- **Prayer, wudu and related rulings:** written by Claude in Pashto, and translated by Claude into Dari, Urdu and English, from two Hanafi texts, *Nur al-Idah* (al-Shurunbulali) and *Mukhtasar al-Quduri*, as published by [OpenITI](https://github.com/OpenITI). The Prophet's lineage: *Sahih al-Bukhari*. Arabic of the supplications: *Hisn al-Muslim* ([data](https://github.com/wafaaelmaandy/Hisn-Muslim-Json)). Not yet checked by a scholar.
- **Prayer times and qibla:** [adhan-js](https://github.com/batoulapps/adhan-js), MIT.
- **Fonts:** Vazirmatn (`fonts/OFL.txt`), Amiri (`fonts/OFL-Amiri.txt`) and Noto Nastaliq Urdu (`fonts/OFL-Nastaliq.txt`), SIL Open Font License.
