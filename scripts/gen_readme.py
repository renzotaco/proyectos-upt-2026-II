import json
from pathlib import Path
OUT = Path(__file__).resolve().parent.parent
# URL pública del sitio; complétela al activar GitHub Pages (Settings → Pages → main / root).
PAGES_URL = None  # p. ej. "https://<usuario>.github.io/proyectos-upt-2026-II/"
cat = json.load(open(OUT / "catalogo_proyectos.json", encoding="utf-8"))["proyectos"]
CUR = [("SO1", "SI-682_SO1", "SI-682 Sistemas Operativos I"), ("SO2", "SI-782_SO2", "SI-782 Sistemas Operativos II"),
       ("SEGTI", "SI-082_SEGTI", "SI-082 Seguridad de TI")]
L = ["# Proyectos destacados UPT 2026-II", "",
     "Repositorio centralizado con los mejores proyectos finales (Unidad III) del semestre 2026-II de la Escuela "
     "Profesional de Ingeniería de Sistemas de la Universidad Privada de Tacna, en tres cursos: "
     "**Sistemas Operativos I (SI-682)**, **Sistemas Operativos II (SI-782)** y **Seguridad de TI (SI-082)**.", "",
     f"Total de proyectos catalogados: **{len(cat)}**.", "",
     "## 🌐 Portafolio web interactivo", "",
     (f"**[Abrir el portafolio interactivo]({PAGES_URL})** — mapa en árbol de cursos y proyectos, búsqueda por tecnología, "
      "vista de tarjetas y ficha de cada proyecto." if PAGES_URL else
      "**[Abrir el portafolio interactivo](index.html)** — mapa en árbol de cursos y proyectos, búsqueda por tecnología, "
      "vista de tarjetas y ficha de cada proyecto. Para verlo como sitio, active GitHub Pages en *Settings → Pages → "
      "Deploy from a branch → `main` / `(root)`*; quedará en `https://<usuario>.github.io/proyectos-upt-2026-II/`. "
      "Localmente basta con abrir `index.html` en el navegador."), "",
     "## Criterios de selección", "",
     "1. **Calidad técnica:** proyectos mejor evaluados de cada curso en la rúbrica de *Proyecto Del Curso.pdf* "
     "(investigación, diseño, seguridad, implementación, documentación y repositorio).",
     "2. **Evidencia verificable:** informe entregado, repositorio GitHub público con `README.md` y sitio en GitHub Pages accesibles "
     "(verificados el 17/12/2026), y estructura `/investigacion`, `/diseno`, `/implementacion`, `/manuales`, `/presentacion` "
     "completa o equivalente.", "",
     "## Catálogo", ""]
def _tabla_usos():
    cats = {}
    for r in cat:
        cats.setdefault(r.get("aplicacion", "Otros"), []).append(r)
    T = ["## Utilidades y casos de uso", "",
         "Agrupación de los proyectos según su aplicación real. Cada fila enlaza a la ficha y al repositorio original del equipo.", ""]
    for nombre, rows in cats.items():
        T += [f"### {nombre}", "", "| Proyecto | Problema que resuelve | A quién le sirve | Reutilizar |", "|---|---|---|---|"]
        for r in rows:
            T.append(f"| [{r['titulo']}]({r['ruta']}/FICHA.md) | {r.get('problema', '')} | {r.get('caso_de_uso', '')} | [GitHub]({r['github']}) |")
        T.append("")
    return T
for cur, carpeta, nombre in CUR:
    rows = [r for r in cat if r["curso"] == cur]
    L += [f"### [{nombre}]({carpeta}/README.md)", "",
          "| # | Proyecto | Integrantes | Tecnologías | GitHub original | GitHub Pages | Estructura |",
          "|---|---|---|---|---|---|---|"]
    for r in rows:
        repo = r["github"].replace("https://github.com/", "")
        L.append(f"| {r['orden']} | [{r['titulo']}]({r['ruta']}/FICHA.md) | {', '.join(r['integrantes'])} | "
                 f"{', '.join(r['tecnologias'])} | [{repo}]({r['github']}) | [sitio]({r['github_pages']}) | {r['estructura']} |")
    L.append("")
L += _tabla_usos()
L += ["## Estructura del repositorio", "", "```text",
      "proyectos-upt-2026-II/",
      "├── index.html                 ← portafolio web interactivo (GitHub Pages)",
      "├── assets/                    ← estilos, JavaScript, portadas SVG y vistas previas",
      "├── README.md                  ← este catálogo",
      "├── catalogo_proyectos.json    ← metadatos estructurados",
      "├── catalogo_proyectos.csv     ← versión tabular",
      "├── SI-682_SO1/ · SI-782_SO2/ · SI-082_SEGTI/",
      "│   ├── README.md              ← tabla del curso",
      "│   └── <proyecto>/",
      "│       ├── FICHA.md           ← resumen técnico, integrantes, enlaces y cumplimiento",
      "│       ├── docs/              ← informe, manuales y presentación (aula_* = Moodle, repo_* = GitHub)",
      "│       └── repo_snapshot/     ← README, scripts y configuración ligera + ESTRUCTURA_REPO.md",
      "├── scripts/                   ← generadores: build.py, gen_readme.py, gen_covers.py, gen_site.py",
      "```", "",
      "El código completo, los datasets, las evidencias y los archivos de más de 10 MB permanecen en el repositorio original "
      "de cada grupo; `repo_snapshot/` es una copia ligera para consulta.", "",
      "## Autoría y uso", "",
      "Cada proyecto pertenece a sus integrantes. Este catálogo se publica con fines académicos y de difusión; para reutilizar "
      "un proyecto, consulte y cite el repositorio original y su licencia.", ""]
(OUT / "README.md").write_text("\n".join(L), encoding="utf-8")
print("README OK")
