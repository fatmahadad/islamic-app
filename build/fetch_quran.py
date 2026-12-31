#!/usr/bin/env python3
"""يبني data/quran من موسوعة القرآن الكريم QuranEnc (واجهة المطورين المجانية).

المصدر: https://quranenc.com  — مفتاح الترجمة: arabic_moyassar (التفسير الميسر،
مجمع الملك فهد لطباعة المصحف الشريف).
المخرجات: data/quran/index.json، data/quran/sNNN.json، data/quran/search.json، data/quran/daily.json
الشروط: ذكر المصدر (QuranEnc) داخل التطبيق — مطبَّق في الشاشات وملف CREDITS.md.
"""
import json, os, re, urllib.request

KEY = "arabic_moyassar"
OUT = os.path.join(os.path.dirname(__file__), "..", "data", "quran")
UA = {"User-Agent": "Mozilla/5.0 (compatible; nur-app-build/1.0)"}
HAR = re.compile(r"[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]")

def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode("utf-8")

def norm(s):
    s = HAR.sub("", s)
    for a, b in (("أ", "ا"), ("إ", "ا"), ("آ", "ا"), ("ٱ", "ا"), ("ى", "ي"), ("ة", "ه"), ("ؤ", "و"), ("ئ", "ي")):
        s = s.replace(a, b)
    return s

def translation_meta():
    """اسم الترجمة ورقم إصدارها كما تنشره الموسوعة — يُكتب في data/quran/meta.json ويُعرض داخل التطبيق."""
    html = get("https://quranenc.com/ar/home")
    m = re.search(r'\{"key":"%s".*?\}' % KEY, html)
    if not m:
        raise SystemExit("لم أجد بيانات الترجمة في صفحة الموسوعة")
    d = json.loads(m.group(0))
    return {"key": d["key"], "title": d["title"], "description": d["desc"],
            "version": d["version"], "date": d["date"], "url": d["url"],
            "source": "QuranEnc.com", "fetched": __import__("datetime").date.today().isoformat()}


def sura_names():
    """أسماء السور الـ114 كما تعرضها صفحة الموسوعة نفسها."""
    html = get("https://quranenc.com/ar/browse/" + KEY)
    i = html.find('"names":[')
    start = html.rfind("{", 0, i)
    depth = 0
    for j in range(start, len(html)):
        if html[j] == "{":
            depth += 1
        elif html[j] == "}":
            depth -= 1
            if depth == 0:
                return json.loads(html[start:j + 1])["names"]
    raise SystemExit("لم أجد أسماء السور في الصفحة")

def main():
    os.makedirs(OUT, exist_ok=True)
    meta = translation_meta()
    json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"), ensure_ascii=False, indent=1)
    print("الترجمة:", meta["title"], meta["version"], meta["date"])
    names = sura_names()
    assert len(names) == 114, names[:3]
    index, search = [], []
    for n in range(1, 115):
        data = json.loads(get("https://quranenc.com/api/v1/translation/sura/%s/%d" % (KEY, n)))["result"]
        ayat = [{"a": int(r["aya"]), "t": r["arabic_text"], "f": r["translation"]} for r in data]
        assert [a["a"] for a in ayat] == list(range(1, len(ayat) + 1)), n
        json.dump({"n": n, "name": names[n - 1], "ayat": ayat},
                  open(os.path.join(OUT, "s%03d.json" % n), "w"), ensure_ascii=False, separators=(",", ":"))
        index.append({"n": n, "name": names[n - 1], "ayat": len(ayat)})
        for a in ayat:
            search.append([n, a["a"], norm(a["t"])])
    json.dump(index, open(os.path.join(OUT, "index.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(search, open(os.path.join(OUT, "search.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    print("سور:", len(index), "آيات:", sum(i["ayat"] for i in index))

if __name__ == "__main__":
    main()
