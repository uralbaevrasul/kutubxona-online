# «Kutubxona» veb-tizimi — front-end arxitekturasi

## Katalog tuzilmasi

```
kutubxona/
├── index.html        # asosiy sahifa (HTML5, semantik teglar)
├── style.css         # barcha uslublar (alohida fayl)
├── ARXITEKTURA.md    # shu hujjat
└── images/           # barcha rasmlar
    ├── logo.svg      # tizim logotipi (header)
    ├── hero.svg      # bosh banner
    ├── about.svg     # "Tizim haqida" rasmi
    ├── book1.svg     # badiiy adabiyot
    ├── book2.svg     # ilmiy adabiyot
    └── book3.svg     # tarixiy adabiyot
```

## Sahifa tuzilmasi (semantik)

```
<body>
├── <header>                 logotip (rasm) + tizim nomi + <nav> menyu
├── <main>
│   ├── <section #bosh-sahifa>   hero banner
│   ├── <section #katalog>       kitob kategoriyalari (kartalar)
│   ├── <section #malumot>       tizim haqida ma'lumot + rasm
│   ├── <section #jadval>        kitoblar jadvali (<table>)
│   └── <section #aloqa>         a'zo bo'lish formasi (<form>)
└── <footer>                 Kopirayt – Muallif FISH – Yil
```

## Talablar bo'yicha moslik

| Talab | Bajarilishi |
|---|---|
| HTML va CSS alohida | index.html, style.css |
| Rasmlar katalogi | images/ |
| HTML5 + semantik teglar | header, nav, main, section, footer |
| Header (logo + nom), menyu, kontent, footer | mavjud |
| Kontent: ma'lumot, rasm, jadval, forma | hammasi mavjud |
| Toza dizayn, mos ranglar, o'qishga qulay shrift | yashil–krem–oltin palitra, Inter / Merriweather |

## Dizayn
- Ranglar: to'q yashil `#1f3a34`, krem `#f4ead5`, oltin `#d9a441`
- Shriftlar: Inter (matn), Merriweather (sarlavha)
- Responsiv: telefon va planshetda ham to'g'ri ko'rinadi
