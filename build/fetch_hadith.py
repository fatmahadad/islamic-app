#!/usr/bin/env python3
"""يبني data/hadith من موسوعة الأحاديث النبوية المترجمة HadeethEnc.

المصدر: https://hadeethenc.com — تنزيل SQLite الكامل للغة العربية:
https://hadeethenc.com/downloads/sqlite/ar.sqlite.zip
المخرجات: categories.json (شجرة الأبواب)، index.json (فهرس الأحاديث)،
chunk-N.json (نصوص الأحاديث وشروحها مقسمة)، search.json (فهرس بحث).
الشروط: ذكر المصدر (HadeethEnc) داخل التطبيق — مطبَّق في الشاشات وملف CREDITS.md.
"""
import json, os, re, sqlite3, tempfile, urllib.request, zipfile

OUT = os.path.join(os.path.dirname(__file__), "..", "data", "hadith")
URL = "https://hadeethenc.com/downloads/sqlite/ar.sqlite.zip"
CHUNK = 300
HAR = re.compile(r"[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]")

def norm(s):
    s = HAR.sub("", s or "")
    for a, b in (("أ", "ا"), ("إ", "ا"), ("آ", "ا"), ("ٱ", "ا"), ("ى", "ي"), ("ة", "ه"), ("ؤ", "و"), ("ئ", "ي")):
        s = s.replace(a, b)
    return s

def download():
    tmp = tempfile.mkdtemp()
    zpath = os.path.join(tmp, "ar.sqlite.zip")
    urllib.request.urlretrieve(URL, zpath)
    with zipfile.ZipFile(zpath) as z:
        z.extractall(tmp)
    for f in os.listdir(tmp):
        if f.endswith(".sqlite"):
            return os.path.join(tmp, f)
    raise SystemExit("لا يوجد ملف sqlite في الأرشيف")


def dataset_meta():
    """تاريخ بناء ملف البيانات المنشور = مرجع النسخة؛ الموسوعة لا تنشر رقم إصدار للمجموعة."""
    import datetime
    tmp = tempfile.mkdtemp()
    zpath = os.path.join(tmp, "ar.sqlite.zip")
    urllib.request.urlretrieve(URL, zpath)
    with zipfile.ZipFile(zpath) as z:
        info = [i for i in z.infolist() if i.filename.endswith(".sqlite")][0]
    d = datetime.date(*info.date_time[:3])
    return {"source": "HadeethEnc.com", "dataset": info.filename,
            "date": d.strftime("%d/%m/%Y"),
            "note": "لا تنشر الموسوعة رقم إصدار للمجموعة؛ تاريخ بناء الملف هو مرجع النسخة.",
            "url": "https://hadeethenc.com/ar/browse/download/ar/sqlite",
            "fetched": datetime.date.today().isoformat()}

def main():
    os.makedirs(OUT, exist_ok=True)
    meta = dataset_meta()
    json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"), ensure_ascii=False, indent=1)
    print("نسخة البيانات:", meta["date"])
    db = download()
    c = sqlite3.connect(db)
    c.row_factory = sqlite3.Row
    cats = [{"id": r["id"], "t": r["title"], "p": r["parent_id"], "n": r["num"]}
            for r in c.execute("select * from categories")]
    json.dump(cats, open(os.path.join(OUT, "categories.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    parent = {x["id"]: x["p"] for x in cats}

    def root(cid):
        cur, seen = cid, set()
        while cur in parent:
            p = parent[cur]
            if p in (0, None):
                return cur
            if cur in seen:
                return None
            seen.add(cur)
            cur = p
        return None

    h2c = {}
    for r in c.execute("select category_id, hadeeth_id from category_hadeeth"):
        h2c.setdefault(r["hadeeth_id"], []).append(r["category_id"])

    rows = [dict(r) for r in c.execute("select * from hadeeths where current=1 order by id")]
    index, search, chunks = [], [], {}
    for i, h in enumerate(rows):
        cids = sorted(set(h2c.get(h["id"], [])))
        roots = [x for x in (root(x) for x in cids) if x]
        if not roots:
            continue
        ch = i // CHUNK
        chunks.setdefault(ch, {})[h["id"]] = {
            "h": h["hadeeth"], "e": h["explanation"] or "",
            "hi": json.loads(h["hints"]) if h["hints"] else [],
            "w": json.loads(h["words_meanings"]) if h["words_meanings"] else [],
            "g": h["grade"] or "", "at": h["attribution"] or "", "rf": h["reference"] or "",
            "c": cids
        }
        index.append({"id": h["id"], "t": h["title"], "g": h["grade"] or "", "r": roots[0], "c": cids, "ch": ch})
        search.append([h["id"], norm(h["title"]), norm(h["hadeeth"])[:400]])
    for ch, recs in chunks.items():
        json.dump(recs, open(os.path.join(OUT, "chunk-%d.json" % ch), "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(index, open(os.path.join(OUT, "index.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(search, open(os.path.join(OUT, "search.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    print("أحاديث:", len(index), "أبواب:", len(cats), "ملفات:", len(chunks))

if __name__ == "__main__":
    main()
