# Islamic app — web demo

A web version of my Flutter **Islamic app**, Arabic first and right to left: prayer times calculated on the device, the qibla direction, a tasbih counter, adhkar with counters and six short surahs.

**Live demo:** https://fatmahadad.github.io/islamic-app/

## What it does

- Prayer times for 18 cities, or for your own location if you allow it, with the next prayer and a live countdown
- Five calculation methods (Egyptian, Muslim World League, Umm al-Qura, Karachi, ISNA) and the sunrise time shown so the end of fajr is clear
- Qibla direction: the bearing to the Kaaba in degrees from true north, the distance, and a dial that can follow the phone's compass where the browser allows it
- Tasbih counter with targets of 33, 99, 100 or 1,000, haptic feedback where supported, and a saved total
- Adhkar with a counter for each dhikr
- Six short surahs: al-Fatiha, al-Ikhlas, al-Falaq, an-Nas, al-Kawthar and al-Asr
- Hijri date (Umm al-Qura calendar) and the Gregorian date

## How it is built

Plain HTML, CSS and JavaScript in one file, with no external services. The prayer times and the qibla bearing are computed in the page from the city's coordinates using the standard solar formulas (Julian day, solar declination, equation of time, the sun's angle below the horizon for fajr and isha, and the shadow factor for asr). The Hijri date comes from the browser's built-in Umm al-Qura calendar. The counter and the chosen city and method are kept in `localStorage`.

## Run it

Open `index.html` in a browser. Location needs `https://` or `localhost`, which the live demo has.

## Note

Calculated times can differ a few minutes from your local mosque, so check with the mosque for prayer. This is the web demo of the Flutter app of the same name, built as a portfolio sample.
