#!/usr/bin/env python3
"""Assemble le site AKILI ESG.

Chaque page vit dans _pages/<nom>.html : quelques lignes « clé: valeur »,
une ligne « --- », puis le contenu. Ce script l'insère dans _pages/_gabarit.html
(en-tête, menu, pied de page communs) et écrit <nom>.html à la racine.
Les articles vivent dans _pages/blog/ et sont écrits dans blog/.

Usage : python3 _outils/construire.py
"""
import html
import pathlib
import re

RACINE = pathlib.Path(__file__).resolve().parent.parent
PAGES = RACINE / "_pages"
GABARIT = (PAGES / "_gabarit.html").read_text(encoding="utf-8")
MOIS = {m: i for i, m in enumerate(
    "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(), 1)}


def lire(fichier):
    texte = fichier.read_text(encoding="utf-8")
    tete, contenu = texte.split("\n---\n", 1)
    meta = dict(l.split(":", 1) for l in tete.strip().splitlines())
    return {k.strip(): v.strip() for k, v in meta.items()}, contenu


def ecrire(cible, meta, contenu, r):
    page = (GABARIT.replace("{{titre}}", html.escape(meta["titre"]))
            .replace("{{description}}", html.escape(meta["description"]))
            .replace("{{contenu}}", contenu.strip())
            .replace("{{r}}", r))
    cible.parent.mkdir(exist_ok=True)
    cible.write_text(page, encoding="utf-8")
    print("écrit", cible.relative_to(RACINE))


def carte(a, r):
    return (f'<a class="article-carte" href="{r}blog/{a["slug"]}.html" data-cat="{a["cat"]}">'
            f'<span class="cat">{a["cat"]}</span><h3>{a["court"]}</h3><p>{a["resume"]}</p>'
            f'<small>{a["auteur"]} · {a["date"]} · {a["lecture"]}</small></a>')


# Articles du blog, du plus récent au plus ancien
articles = []
for f in sorted((PAGES / "blog").glob("*.html")):
    meta, contenu = lire(f)
    mois, annee = meta["date"].split()
    meta.update(slug=f.stem, tri=int(annee) * 100 + MOIS[mois.lower()], contenu=contenu)
    articles.append(meta)
articles.sort(key=lambda a: a["tri"], reverse=True)

for a in articles:
    corps = f'''<section><div class="wrap etroit">
<p class="fil"><a href="../blog.html">Blog</a> · {a["cat"]}</p>
<h1 style="font-size:clamp(32px,4.6vw,48px)">{a["titre_article"]}</h1>
<p class="petit" style="margin:16px 0 40px">{a["auteur"]} · {a["date"]} · {a["lecture"]}</p>
<div class="texte">{a["contenu"].strip()}</div>
<div class="appel" style="margin-top:56px;grid-template-columns:1fr"><div>
<h2 style="font-size:30px">Une question sur votre situation ?</h2>
<div class="actions" style="margin-top:20px"><a class="btn btn-plein" href="https://calendly.com/karamokobehdiaby/30min" target="_blank" rel="noopener">Prendre rendez-vous</a><a class="btn btn-ligne" href="../blog.html">Tous les articles</a></div>
</div></div>
</div></section>'''
    ecrire(RACINE / "blog" / f"{a['slug']}.html",
           {"titre": a["titre_article"] + " · AKILI ESG", "description": a["resume"]}, corps, "../")

categories = sorted({a["cat"] for a in articles})
for f in sorted(PAGES.glob("*.html")):
    if f.name.startswith("_"):
        continue
    meta, contenu = lire(f)
    contenu = (contenu
               .replace("{{articles}}", "\n".join(carte(a, "") for a in articles))
               .replace("{{articles_recents}}", "\n".join(carte(a, "") for a in articles[:3]))
               .replace("{{filtres}}", "".join(
                   f'<button type="button" data-cat="{c}" aria-pressed="false">{c}</button>' for c in categories)))
    ecrire(RACINE / f.name, meta, contenu, "")

reste = [p for p in RACINE.glob("*.html") if re.search(r"\{\{\w+\}\}", p.read_text(encoding="utf-8"))]
assert not reste, f"balises non remplacées dans {reste}"
