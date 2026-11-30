"""Construit la démo web autonome dans _site/ (publiée sur GitHub Pages).

Assemble web/index.html (fragment prévu pour un hôte de tableau de bord) avec
web/autonome/ (thème + moteur qui recrée l'interface `dash`) et copie web/data/.

Usage : python scripts/construire_demo.py
"""
from pathlib import Path
import shutil

RACINE = Path(__file__).resolve().parent.parent
WEB = RACINE / "web"
SORTIE = RACINE / "_site"
DEPOT = "https://github.com/betsaleel10-cmyk/banque-awale-powerbi"
D3 = "https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js"
D3_SRI = "sha384-CjloA8y00+1SDAUkjs099PVfnY2KmDC2BZnws9kh8D/lX1s46w6EPhpXdqMfjK6i"

fragment = (WEB / "index.html").read_text(encoding="utf-8")
fragment = fragment.replace('<meta name="dash-one-writer">', "", 1).strip()

page = f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Banque Awalé CI · Tableau de bord de direction (démo)</title>
<meta name="description" content="Démo interactive d'un tableau de bord bancaire (données fictives) : indicateurs clés, évolution N vs N-1, performance des agences, canaux, campagnes et réclamations.">
<link rel="stylesheet" href="theme.css">
<script src="{D3}" integrity="{D3_SRI}" crossorigin="anonymous"></script>
<script src="moteur.js"></script>
</head>
<body>
<div class="demo-bandeau">
  <div class="demo-bandeau-inner">
    <span>Démo interactive · données 100 % fictives · version web du rapport Power BI de 8 pages</span>
    <a href="{DEPOT}">Voir le projet complet sur GitHub</a>
  </div>
</div>
<main class="demo-page">
{fragment}
</main>
<p class="demo-pied">Banque Awalé CI est une banque fictive. Modèle Power BI, mesures DAX et rapport complet : <a href="{DEPOT}">{DEPOT.removeprefix("https://")}</a>.</p>
<script>dash._start();</script>
</body>
</html>
"""

if SORTIE.exists():
    shutil.rmtree(SORTIE)
SORTIE.mkdir()
(SORTIE / "index.html").write_text(page, encoding="utf-8")
for f in ("theme.css", "moteur.js"):
    shutil.copy2(WEB / "autonome" / f, SORTIE / f)
shutil.copytree(WEB / "data", SORTIE / "data")
(SORTIE / ".nojekyll").write_text("")
print(f"Démo construite dans {SORTIE}")
