"""Genera las 12 portadas vectoriales (SVG 16:9, fondo blanco sólido) en assets/img/covers/.

Cada portada es un diagrama simplificado de la arquitectura del proyecto, dibujado con
primitivas propias (servidores, nubes, escudos, túneles...). Uso: python scripts/gen_covers.py
"""
from pathlib import Path
import math

OUT = Path(__file__).resolve().parent.parent / "assets" / "img" / "covers"
W, H = 1600, 900
INK, MUTED, LINE = "#0F172A", "#64748B", "#CBD5E1"
PAL = {
    "SO1": dict(c="#1D4ED8", m="#60A5FA", l="#DBEAFE", xl="#EFF6FF"),
    "SO2": dict(c="#0F766E", m="#2DD4BF", l="#CCFBF1", xl="#F0FDFA"),
    "SEGTI": dict(c="#4338CA", m="#818CF8", l="#E0E7FF", xl="#EEF2FF"),
}
ALERT = "#DC2626"
FONT = "Inter, 'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif"


class S:
    """Acumulador de elementos SVG con primitivas de dibujo."""

    def __init__(self, p):
        self.p, self.e = p, []

    def add(self, s):
        self.e.append(s)
        return self

    # ---------- básicos ----------
    def text(self, x, y, t, size=26, fill=INK, w=600, anchor="middle", ls=0):
        return self.add(f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="{w}" '
                        f'fill="{fill}" text-anchor="{anchor}" letter-spacing="{ls}">{t}</text>')

    def chip(self, x, y, t, fill=None, color=None, size=22, pad=20):
        fill = fill or self.p["l"]; color = color or self.p["c"]
        w = int(len(t) * size * 0.58) + pad * 2; h = size + 22
        self.add(f'<rect x="{x - w/2}" y="{y - h/2}" width="{w}" height="{h}" rx="{h/2}" fill="{fill}"/>')
        return self.text(x, y + size * 0.36, t, size, color, 700)

    def curve(self, x1, y1, x2, y2, color=None, width=4, dash=None, horiz=True, op=1):
        color = color or self.p["m"]
        if horiz:
            mx = (x1 + x2) / 2; d = f"M{x1},{y1} C{mx},{y1} {mx},{y2} {x2},{y2}"
        else:
            my = (y1 + y2) / 2; d = f"M{x1},{y1} C{x1},{my} {x2},{my} {x2},{y2}"
        da = f' stroke-dasharray="{dash}"' if dash else ""
        return self.add(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round"{da} opacity="{op}"/>')

    def line(self, x1, y1, x2, y2, color=None, width=4, dash=None, op=1):
        color = color or self.p["m"]; da = f' stroke-dasharray="{dash}"' if dash else ""
        return self.add(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{width}" stroke-linecap="round"{da} opacity="{op}"/>')

    def arrow(self, x1, y1, x2, y2, color=None, width=4, dash=None):
        color = color or self.p["c"]
        self.line(x1, y1, x2, y2, color, width, dash)
        a = math.atan2(y2 - y1, x2 - x1); L = 16
        p1 = (x2 - L * math.cos(a - 0.45), y2 - L * math.sin(a - 0.45))
        p2 = (x2 - L * math.cos(a + 0.45), y2 - L * math.sin(a + 0.45))
        return self.add(f'<path d="M{p1[0]:.1f},{p1[1]:.1f} L{x2},{y2} L{p2[0]:.1f},{p2[1]:.1f}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>')

    # ---------- iconos ----------
    def server(self, x, y, w=120, h=150, label=None, color=None, fill="#FFFFFF", units=3):
        c = color or self.p["c"]
        self.add(f'<rect x="{x - w/2}" y="{y - h/2}" width="{w}" height="{h}" rx="16" fill="{fill}" stroke="{c}" stroke-width="4"/>')
        uh = (h - 24) / units
        for i in range(units):
            yy = y - h / 2 + 12 + i * uh
            self.add(f'<rect x="{x - w/2 + 12}" y="{yy + 4}" width="{w - 24}" height="{uh - 8}" rx="7" fill="{self.p["xl"]}" stroke="{self.p["l"]}" stroke-width="2"/>')
            self.add(f'<circle cx="{x - w/2 + 28}" cy="{yy + uh/2}" r="5" fill="{self.p["m"]}"/>')
            self.add(f'<line x1="{x - w/2 + 44}" y1="{yy + uh/2}" x2="{x + w/2 - 24}" y2="{yy + uh/2}" stroke="{self.p["l"]}" stroke-width="4" stroke-linecap="round"/>')
        if label:
            self.text(x, y + h / 2 + 34, label, 22, MUTED, 600)
        return self

    def db(self, x, y, w=150, h=130, label=None, color=None):
        c = color or self.p["c"]; rx, ry = w / 2, 20
        self.add(f'<path d="M{x - rx},{y - h/2 + ry} L{x - rx},{y + h/2 - ry} A{rx},{ry} 0 0 0 {x + rx},{y + h/2 - ry} L{x + rx},{y - h/2 + ry}" fill="{self.p["xl"]}" stroke="{c}" stroke-width="4"/>')
        self.add(f'<ellipse cx="{x}" cy="{y - h/2 + ry}" rx="{rx}" ry="{ry}" fill="#FFFFFF" stroke="{c}" stroke-width="4"/>')
        self.add(f'<path d="M{x - rx},{y} A{rx},{ry} 0 0 0 {x + rx},{y}" fill="none" stroke="{self.p["m"]}" stroke-width="3"/>')
        if label:
            self.text(x, y + h / 2 + 34, label, 22, MUTED, 600)
        return self

    def cloud(self, x, y, s=1.0, color=None, fill=None, label=None):
        c = color or self.p["c"]; f = fill or self.p["xl"]
        d = (f"M{x - 150*s},{y + 60*s} C{x - 230*s},{y + 60*s} {x - 230*s},{y - 40*s} {x - 150*s},{y - 40*s} "
             f"C{x - 140*s},{y - 120*s} {x - 30*s},{y - 130*s} {x},{y - 70*s} "
             f"C{x + 40*s},{y - 140*s} {x + 170*s},{y - 110*s} {x + 160*s},{y - 30*s} "
             f"C{x + 240*s},{y - 20*s} {x + 230*s},{y + 60*s} {x + 160*s},{y + 60*s} Z")
        self.add(f'<path d="{d}" fill="{f}" stroke="{c}" stroke-width="4" stroke-linejoin="round"/>')
        if label:
            self.text(x, y + 20 * s, label, int(30 * s), c, 800)
        return self

    def monitor(self, x, y, w=200, h=130, color=None, kind="bars", label=None):
        c = color or self.p["c"]
        self.add(f'<rect x="{x - w/2}" y="{y - h/2}" width="{w}" height="{h}" rx="14" fill="#FFFFFF" stroke="{c}" stroke-width="4"/>')
        self.add(f'<path d="M{x - 26},{y + h/2} L{x - 34},{y + h/2 + 26} L{x + 34},{y + h/2 + 26} L{x + 26},{y + h/2}" fill="{self.p["l"]}" stroke="{c}" stroke-width="3"/>')
        ix, iy, iw, ih = x - w / 2 + 16, y - h / 2 + 16, w - 32, h - 32
        if kind == "bars":
            n = 5; bw = iw / n * 0.6
            for i, v in enumerate([0.45, 0.8, 0.55, 0.95, 0.7]):
                bx = ix + i * iw / n + (iw / n - bw) / 2
                self.add(f'<rect x="{bx}" y="{iy + ih * (1 - v)}" width="{bw}" height="{ih * v}" rx="4" fill="{self.p["m"] if i % 2 else c}"/>')
        elif kind == "line":
            pts = " ".join(f"{ix + i * iw / 6:.0f},{iy + ih * v:.0f}" for i, v in enumerate([0.8, 0.55, 0.65, 0.3, 0.45, 0.15, 0.35]))
            self.add(f'<polyline points="{pts}" fill="none" stroke="{c}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>')
            self.add(f'<line x1="{ix}" y1="{iy + ih}" x2="{ix + iw}" y2="{iy + ih}" stroke="{self.p["l"]}" stroke-width="3"/>')
        elif kind == "desktop":
            self.add(f'<rect x="{ix}" y="{iy}" width="{iw}" height="{ih}" rx="6" fill="{self.p["xl"]}"/>')
            for i in range(3):
                self.add(f'<rect x="{ix + 10 + i * 30}" y="{iy + 10}" width="20" height="20" rx="4" fill="{self.p["m"]}"/>')
        elif kind == "logs":
            for i in range(4):
                self.add(f'<rect x="{ix}" y="{iy + i * ih / 4 + 4}" width="{iw * [0.9, 0.6, 0.8, 0.5][i]}" height="{ih / 4 - 10}" rx="4" fill="{self.p["l"] if i % 2 else self.p["m"]}"/>')
        elif kind == "radar":
            cx, cy, r = x, y, min(iw, ih) / 2
            for k in (1, 0.66, 0.33):
                self.add(f'<circle cx="{cx}" cy="{cy}" r="{r * k}" fill="none" stroke="{self.p["l"]}" stroke-width="3"/>')
            self.add(f'<path d="M{cx},{cy} L{cx + r},{cy} A{r},{r} 0 0 0 {cx + r * 0.5},{cy - r * 0.866} Z" fill="{self.p["m"]}" opacity="0.55"/>')
            self.add(f'<circle cx="{cx + r * 0.45}" cy="{cy - r * 0.3}" r="7" fill="{ALERT}"/>')
            self.add(f'<circle cx="{cx - r * 0.5}" cy="{cy + r * 0.35}" r="6" fill="{c}"/>')
        if label:
            self.text(x, y + h / 2 + 60, label, 22, MUTED, 600)
        return self

    def shield(self, x, y, s=1.0, color=None, mark="check", fill="#FFFFFF"):
        c = color or self.p["c"]
        d = (f"M{x},{y - 70*s} L{x + 58*s},{y - 48*s} C{x + 58*s},{y + 10*s} {x + 40*s},{y + 50*s} {x},{y + 74*s} "
             f"C{x - 40*s},{y + 50*s} {x - 58*s},{y + 10*s} {x - 58*s},{y - 48*s} Z")
        self.add(f'<path d="{d}" fill="{fill}" stroke="{c}" stroke-width="{5*s:.1f}" stroke-linejoin="round"/>')
        if mark == "check":
            self.add(f'<path d="M{x - 24*s},{y + 2*s} L{x - 6*s},{y + 20*s} L{x + 26*s},{y - 16*s}" fill="none" stroke="{c}" stroke-width="{8*s:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
        elif mark == "lock":
            self.lock(x, y + 6 * s, 0.55 * s, c)
        elif mark == "eye":
            self.add(f'<path d="M{x - 30*s},{y} Q{x},{y - 30*s} {x + 30*s},{y} Q{x},{y + 30*s} {x - 30*s},{y} Z" fill="none" stroke="{c}" stroke-width="{5*s:.1f}"/>')
            self.add(f'<circle cx="{x}" cy="{y}" r="{9*s}" fill="{c}"/>')
        return self

    def lock(self, x, y, s=1.0, color=None):
        c = color or self.p["c"]
        self.add(f'<path d="M{x - 22*s},{y - 8*s} L{x - 22*s},{y - 30*s} A{22*s},{22*s} 0 0 1 {x + 22*s},{y - 30*s} L{x + 22*s},{y - 8*s}" fill="none" stroke="{c}" stroke-width="{7*s:.1f}"/>')
        self.add(f'<rect x="{x - 36*s}" y="{y - 10*s}" width="{72*s}" height="{58*s}" rx="{10*s}" fill="{c}"/>')
        return self.add(f'<circle cx="{x}" cy="{y + 16*s}" r="{8*s}" fill="#FFFFFF"/>')

    def chat(self, x, y, w=190, h=110, color=None, fill=None, lines=3, tail="left", label=None):
        c = color or self.p["c"]; f = fill or "#FFFFFF"
        tx = x - w / 2 + 34 if tail == "left" else x + w / 2 - 34
        self.add(f'<rect x="{x - w/2}" y="{y - h/2}" width="{w}" height="{h}" rx="24" fill="{f}" stroke="{c}" stroke-width="4"/>')
        self.add(f'<path d="M{tx - 12},{y + h/2 - 2} L{tx - (18 if tail == "left" else -18)},{y + h/2 + 26} L{tx + 14},{y + h/2 - 2}" fill="{f}" stroke="{c}" stroke-width="4" stroke-linejoin="round"/>')
        self.add(f'<rect x="{tx - 16}" y="{y + h/2 - 6}" width="32" height="8" fill="{f}"/>')
        for i in range(lines):
            ly = y - h / 2 + 30 + i * (h - 50) / max(1, lines - 1) if lines > 1 else y
            self.add(f'<line x1="{x - w/2 + 26}" y1="{ly}" x2="{x + w/2 - 26 - (40 if i == lines - 1 else 0)}" y2="{ly}" stroke="{self.p["m"]}" stroke-width="7" stroke-linecap="round"/>')
        if label:
            self.text(x, y + h / 2 + 60, label, 22, MUTED, 600)
        return self

    def user(self, x, y, s=1.0, color=None):
        c = color or self.p["c"]
        self.add(f'<circle cx="{x}" cy="{y - 22*s}" r="{20*s}" fill="{self.p["l"]}" stroke="{c}" stroke-width="4"/>')
        return self.add(f'<path d="M{x - 36*s},{y + 40*s} C{x - 36*s},{y + 6*s} {x + 36*s},{y + 6*s} {x + 36*s},{y + 40*s} Z" fill="{self.p["l"]}" stroke="{c}" stroke-width="4" stroke-linejoin="round"/>')

    def phone(self, x, y, color=None, label=None):
        c = color or self.p["c"]
        self.add(f'<rect x="{x - 60}" y="{y - 105}" width="120" height="210" rx="22" fill="#FFFFFF" stroke="{c}" stroke-width="4"/>')
        self.add(f'<rect x="{x - 46}" y="{y - 82}" width="92" height="150" rx="8" fill="{self.p["xl"]}"/>')
        self.add(f'<rect x="{x - 38}" y="{y - 70}" width="60" height="26" rx="13" fill="{self.p["m"]}"/>')
        self.add(f'<rect x="{x - 22}" y="{y - 32}" width="60" height="26" rx="13" fill="{c}"/>')
        self.add(f'<rect x="{x - 38}" y="{y + 6}" width="50" height="26" rx="13" fill="{self.p["m"]}"/>')
        self.add(f'<circle cx="{x}" cy="{y + 86}" r="7" fill="{self.p["l"]}"/>')
        if label:
            self.text(x, y + 145, label, 22, MUTED, 600)
        return self

    def wheel(self, x, y, r=90, color=None):
        c = color or self.p["c"]
        pts = " ".join(f"{x + r * math.cos(-math.pi/2 + i * 2 * math.pi / 7):.1f},{y + r * math.sin(-math.pi/2 + i * 2 * math.pi / 7):.1f}" for i in range(7))
        self.add(f'<polygon points="{pts}" fill="{c}" stroke="{c}" stroke-width="6" stroke-linejoin="round"/>')
        self.add(f'<circle cx="{x}" cy="{y}" r="{r * 0.52}" fill="none" stroke="#FFFFFF" stroke-width="8"/>')
        for i in range(7):
            a = -math.pi / 2 + i * 2 * math.pi / 7
            self.add(f'<line x1="{x + r*0.16*math.cos(a):.1f}" y1="{y + r*0.16*math.sin(a):.1f}" x2="{x + r*0.72*math.cos(a):.1f}" y2="{y + r*0.72*math.sin(a):.1f}" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>')
        return self.add(f'<circle cx="{x}" cy="{y}" r="{r * 0.16}" fill="#FFFFFF"/>')

    def globe(self, x, y, r=70, color=None, label=None):
        c = color or self.p["c"]
        self.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{self.p["xl"]}" stroke="{c}" stroke-width="4"/>')
        self.add(f'<ellipse cx="{x}" cy="{y}" rx="{r * 0.45}" ry="{r}" fill="none" stroke="{self.p["m"]}" stroke-width="3"/>')
        for k in (-0.5, 0, 0.5):
            hw = r * math.sqrt(1 - k * k)
            self.add(f'<line x1="{x - hw}" y1="{y + k * r}" x2="{x + hw}" y2="{y + k * r}" stroke="{self.p["m"]}" stroke-width="3"/>')
        if label:
            self.text(x, y + r + 40, label, 22, MUTED, 600)
        return self

    def wall(self, x, y, w=120, h=200, color=None, label=None):
        c = color or self.p["c"]; rows = 6; bh = h / rows
        self.add(f'<rect x="{x - w/2}" y="{y - h/2}" width="{w}" height="{h}" rx="10" fill="{self.p["l"]}" stroke="{c}" stroke-width="4"/>')
        for i in range(1, rows):
            self.line(x - w / 2, y - h / 2 + i * bh, x + w / 2, y - h / 2 + i * bh, c, 3)
        for i in range(rows):
            off = 0 if i % 2 else w / 2 * 0.5
            for k in (0.33, 0.66):
                xx = x - w / 2 + ((k * w + off) % w)
                self.line(xx, y - h / 2 + i * bh, xx, y - h / 2 + (i + 1) * bh, c, 3)
        if label:
            self.text(x, y + h / 2 + 38, label, 22, MUTED, 600)
        return self

    def gear(self, x, y, r=50, color=None, fill=None):
        c = color or self.p["c"]; f = fill or self.p["l"]; pts = []
        for i in range(16):
            a = i * math.pi / 8; rr = r if i % 2 == 0 else r * 0.78
            for da in (-0.12, 0.12):
                pts.append(f"{x + rr * math.cos(a + da):.1f},{y + rr * math.sin(a + da):.1f}")
        self.add(f'<polygon points="{" ".join(pts)}" fill="{f}" stroke="{c}" stroke-width="4" stroke-linejoin="round"/>')
        return self.add(f'<circle cx="{x}" cy="{y}" r="{r * 0.32}" fill="#FFFFFF" stroke="{c}" stroke-width="4"/>')

    def spark(self, x, y, r=40, color=None):
        c = color or self.p["c"]
        d = f"M{x},{y - r} Q{x + r*0.18},{y - r*0.18} {x + r},{y} Q{x + r*0.18},{y + r*0.18} {x},{y + r} Q{x - r*0.18},{y + r*0.18} {x - r},{y} Q{x - r*0.18},{y - r*0.18} {x},{y - r} Z"
        return self.add(f'<path d="{d}" fill="{c}"/>')

    def doc(self, x, y, w=110, h=140, color=None, label=None):
        c = color or self.p["c"]
        self.add(f'<path d="M{x - w/2},{y - h/2} L{x + w/2 - 30},{y - h/2} L{x + w/2},{y - h/2 + 30} L{x + w/2},{y + h/2} L{x - w/2},{y + h/2} Z" fill="#FFFFFF" stroke="{c}" stroke-width="4" stroke-linejoin="round"/>')
        for i in range(4):
            self.line(x - w / 2 + 18, y - h / 2 + 46 + i * 22, x + w / 2 - 18 - (24 if i == 3 else 0), y - h / 2 + 46 + i * 22, self.p["m"], 6)
        if label:
            self.text(x, y + h / 2 + 34, label, 22, MUTED, 600)
        return self

    def pod(self, x, y, r=26, t="W", color=None):
        c = color or self.p["c"]
        self.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#FFFFFF" stroke="{c}" stroke-width="4"/>')
        return self.text(x, y + r * 0.36, t, int(r * 0.95), c, 800)

    def node(self, x, y, r=46, t="", color=None, fill=None, tcolor=None, size=None):
        c = color or self.p["c"]; f = fill or self.p["l"]
        self.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" stroke="{c}" stroke-width="4"/>')
        return self.text(x, y + (size or r * 0.42) * 0.36, t, size or int(r * 0.42), tcolor or c, 800) if t else self

    def xmark(self, x, y, s=16, color=ALERT):
        self.line(x - s, y - s, x + s, y + s, color, 6)
        return self.line(x - s, y + s, x + s, y - s, color, 6)

    def svg(self, title):
        body = "\n  ".join(self.e)
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{title}">\n'
                f'  <title>{title}</title>\n  <rect width="{W}" height="{H}" fill="#FFFFFF"/>\n  {body}\n</svg>\n')


# ---------------------------------------------------------------- portadas
def cluster():
    s = S(PAL["SO1"])
    xs = [230, 460, 690, 910, 1140, 1370]
    s.chip(800, 90, "WSFC · Windows Server 2022")
    s.node(800, 480, 92, "Rol HA", fill=PAL["SO1"]["c"], tcolor="#FFFFFF", size=34)
    for i, x in enumerate(xs):
        s.curve(x, 372, 800, 392, dash=None, horiz=False, op=0.9)
        s.server(x, 220, 120, 150, f"NODO {i + 1}")
    s.curve(800, 572, 560, 690, horiz=False); s.curve(800, 572, 1040, 690, horiz=False)
    s.db(560, 730, 190, 120, "Almacenamiento iSCSI")
    s.db(1040, 730, 150, 110, "Testigo de quórum")
    s.server(260, 690, 110, 130, "AD DS / DNS", units=2)
    s.curve(315, 690, 708, 500, dash="10 12", op=0.8)
    s.chip(1330, 690, "Conmutación por error", size=20)
    return s.svg("Clúster de alta disponibilidad de seis nodos WSFC")


def rdp():
    s = S(PAL["SO1"])
    s.chip(800, 80, "Monitor de sesiones RDP")
    for i, y in enumerate([250, 450, 650]):
        s.monitor(170, y - 20, 170, 110, kind="desktop")
        s.arrow(270, y - 20, 470, 450 + (i - 1) * 40)
    s.text(370, 200, "RDP · 3389", 22, MUTED, 700)
    s.server(560, 450, 150, 200, "Windows Server")
    s.doc(800, 300, 120, 150, label="Eventos 4624 / 4778")
    s.curve(635, 420, 740, 320)
    s.gear(800, 560, 52); s.text(800, 650, "Colector", 22, MUTED, 600)
    s.curve(635, 480, 748, 560)
    s.lock(1010, 460, 0.9); s.text(1010, 560, "API · mTLS", 22, MUTED, 600)
    s.curve(852, 560, 968, 470); s.curve(860, 300, 968, 450)
    s.monitor(1290, 430, 300, 190, kind="line", label="Tablero de correlación")
    s.line(1052, 460, 1138, 440, width=5)
    s.chip(1290, 690, "Acceso con TOTP", size=20)
    s.chip(560, 720, "4 VLAN filtradas", size=20)
    return s.svg("Monitor de conexiones RDP en Windows")


def rag():
    s = S(PAL["SO1"])
    s.chip(800, 80, "RAG + MCP · soporte técnico")
    s.user(170, 440, 1.4)
    s.chat(390, 330, 230, 110, lines=2, label=None)
    s.text(390, 470, "Consulta", 22, MUTED, 600)
    s.curve(470, 400, 640, 450)
    s.node(760, 450, 110, fill=PAL["SO1"]["xl"])
    s.spark(760, 430, 52); s.text(760, 520, "Asistente", 24, PAL["SO1"]["c"], 800)
    s.curve(870, 410, 1060, 260); s.curve(870, 490, 1060, 650)
    s.db(1150, 260, 170, 130, "Base vectorial (embeddings)")
    for i in range(3):
        s.add(f'<circle cx="{1110 + i * 40}" cy="{270}" r="8" fill="{PAL["SO1"]["m"]}"/>')
    s.gear(1120, 640, 46); s.gear(1200, 690, 34, fill=PAL["SO1"]["xl"])
    s.text(1160, 770, "Herramientas MCP (solo lectura)", 22, MUTED, 600)
    s.curve(1240, 260, 1390, 450); s.curve(1240, 650, 1390, 470)
    s.add(f'<rect x="1360" y="380" width="190" height="150" rx="16" fill="#FFFFFF" stroke="{PAL["SO1"]["c"]}" stroke-width="4"/>')
    s.add(f'<rect x="1360" y="380" width="190" height="34" rx="16" fill="{PAL["SO1"]["l"]}"/>')
    s.text(1455, 485, "ProjectSevera", 22, PAL["SO1"]["c"], 800)
    s.shield(170, 700, 0.8, mark="lock"); s.text(170, 800, "RBAC · BCrypt", 22, MUTED, 600)
    return s.svg("Chatbot RAG con herramientas MCP")


def portal():
    s = S(PAL["SO1"])
    s.chip(800, 70, "Portal académico siempre disponible")
    s.globe(800, 190, 62)
    s.curve(800, 252, 800, 330, horiz=False)
    s.node(800, 380, 52, "NLB", fill=PAL["SO1"]["c"], tcolor="#FFFFFF", size=28)
    s.curve(752, 400, 540, 470, horiz=False); s.curve(848, 400, 1060, 470, horiz=False)
    s.server(540, 540, 120, 140, "IIS 01"); s.server(1060, 540, 120, 140, "IIS 02")
    s.server(220, 470, 110, 130, "DC 01 · AD DS", units=2)
    s.server(220, 720, 110, 130, "DC 02 · AD DS", units=2)
    s.line(220, 588, 220, 650, dash="10 10")
    s.server(1380, 470, 110, 130, "DHCP 01", units=2)
    s.server(1380, 720, 110, 130, "DHCP 02", units=2)
    s.line(1380, 588, 1380, 650, dash="10 10"); s.chip(1470, 620, "failover", size=18)
    s.add(f'<path d="M640,760 C720,700 880,700 960,760" fill="none" stroke="{PAL["SO1"]["m"]}" stroke-width="5" stroke-linecap="round"/>')
    s.add(f'<path d="M960,800 C880,860 720,860 640,800" fill="none" stroke="{PAL["SO1"]["m"]}" stroke-width="5" stroke-linecap="round"/>')
    s.arrow(930, 735, 960, 760, width=5); s.arrow(670, 825, 640, 800, width=5)
    s.text(800, 790, "DFS-R", 30, PAL["SO1"]["c"], 800)
    s.curve(480, 500, 275, 440, dash="8 10", op=0.7)
    return s.svg("Portal académico con IIS, NLB y AD DS redundante")


def k8s():
    s = S(PAL["SO2"])
    s.chip(800, 70, "Kubernetes k0s · 6 VPS · malla WireGuard")
    cx, cy, R = 800, 470, 250
    pts = [(cx + R * 1.25 * math.cos(-math.pi / 2 + i * math.pi / 3), cy + R * math.sin(-math.pi / 2 + i * math.pi / 3)) for i in range(6)]
    for i in range(6):
        for j in range(i + 1, 6):
            s.line(*pts[i], *pts[j], PAL["SO2"]["m"], 3, "8 10", 0.75)
    s.wheel(cx, cy, 95)
    for i, (x, y) in enumerate(pts):
        s.server(x, y, 100, 120, units=2)
        s.text(x, y + 6 if False else y + 92, f"VPS {i + 1}", 20, MUTED, 700)
    for i in range(5):
        s.pod(1250 + i * 62, 780, 24, "W")
    s.text(1374, 840, "WordPress · 5 réplicas", 22, MUTED, 600)
    s.add(f'<rect x="1230" y="120" width="300" height="80" rx="18" fill="{PAL["SO2"]["c"]}"/>')
    s.text(1380, 170, "HAProxy + Keepalived", 24, "#FFFFFF", 700)
    s.curve(1380, 200, 1137, 365, horiz=False, color=PAL["SO2"]["c"])
    s.shield(170, 180, 0.7, mark="lock"); s.text(170, 270, "NetworkPolicies", 20, MUTED, 600)
    return s.svg("Clúster Kubernetes k0s en seis VPS")


def wazuh_azure():
    s = S(PAL["SO2"])
    s.chip(800, 70, "Wazuh SIEM/XDR en Microsoft Azure")
    s.cloud(700, 470, 2.25, label=None)
    s.chip(250, 200, "Microsoft Azure", size=24)
    s.shield(700, 460, 1.15, mark="eye")

    for i, (x, y) in enumerate([(400, 450), (500, 650), (900, 650), (1000, 450), (700, 270)]):
        s.line(700, 460, x, y, PAL["SO2"]["m"], 4, "8 9")
        s.node(x, y, 40, f"A{i + 1}", fill="#FFFFFF", size=22)
    s.chip(700, 575, "Wazuh Manager", fill="#FFFFFF", size=22)
    s.monitor(1360, 420, 280, 180, kind="bars", label="Dashboard · alertas")
    s.curve(1100, 470, 1220, 430, color=PAL["SO2"]["c"])
    s.chip(1360, 700, "FIM · SCA · SSH/RDP", size=20)
    return s.svg("Wazuh SIEM/XDR en cinco nodos sobre Azure")


def hermes_so2():
    s = S(PAL["SO2"])
    s.chip(800, 70, "OpenClaw + Hermes Agent · 5 nodos")
    s.phone(220, 450, label="Telegram")
    s.chat(470, 300, 200, 90, lines=2, tail="left")
    s.add(f'<circle cx="560" cy="360" r="26" fill="{PAL["SO2"]["c"]}"/>')
    s.add('<path d="M546,360 L556,370 L575,350" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')
    s.text(470, 410, "Aprobación", 20, MUTED, 600)
    s.curve(285, 450, 640, 450)
    s.node(760, 450, 110, fill=PAL["SO2"]["xl"])
    s.spark(760, 425, 48); s.text(760, 510, "Hermes", 26, PAL["SO2"]["c"], 800)
    for i, y in enumerate([170, 310, 450, 590, 730]):
        s.curve(870, 450, 1200, y)
        s.server(1270, y, 120, 105, units=2)
        s.text(1400, y + 8, f"Nodo {i + 1}", 22, MUTED, 700, anchor="start")
    s.gear(760, 700, 40); s.text(760, 790, "OpenClaw", 22, MUTED, 600)
    s.line(760, 560, 760, 660, dash="8 8")
    return s.svg("Cinco nodos administrados con Hermes y OpenClaw")


def rustdesk():
    s = S(PAL["SO2"])
    s.chip(800, 70, "RustDesk autoalojado · trazabilidad de sesiones")
    for i, y in enumerate([170, 310, 450, 590, 730]):
        s.monitor(150, y - 12, 140, 86, kind="desktop")
        s.curve(225, y - 12, 470, 450)
    s.add(f'<rect x="470" y="400" width="250" height="100" rx="50" fill="{PAL["SO2"]["xl"]}" stroke="{PAL["SO2"]["c"]}" stroke-width="4"/>')
    s.line(500, 432, 690, 432, PAL["SO2"]["m"], 4, "12 10"); s.line(500, 468, 690, 468, PAL["SO2"]["m"], 4, "12 10")
    s.text(595, 540, "Túnel WireGuard", 22, MUTED, 600)
    s.curve(720, 450, 820, 450)
    s.server(900, 450, 150, 200, "hbbs / hbbr")
    s.lock(1100, 450, 0.85); s.text(1100, 550, "Caddy · TLS", 22, MUTED, 600)
    s.line(975, 450, 1065, 450, width=5)
    s.monitor(1360, 430, 290, 190, kind="logs", label="Dashboard de logs")
    s.line(1135, 450, 1215, 440, width=5)
    s.chip(1360, 700, "RBAC · Docker Compose", size=20)
    return s.svg("RustDesk: rastreo y análisis de logs de conexión remota")


def hermes_segti():
    s = S(PAL["SEGTI"])
    s.chip(800, 70, "Hermes · administración segura por mensajería")
    s.chat(230, 300, 220, 100, lines=2, label=None); s.text(230, 400, "Bot de Telegram", 22, MUTED, 600)
    s.chat(230, 580, 220, 100, lines=2, fill=PAL["SEGTI"]["xl"]); s.text(230, 680, "Bot de Slack", 22, MUTED, 600)
    s.curve(345, 300, 560, 450); s.curve(345, 580, 560, 450)
    s.shield(640, 450, 1.25, mark="check")
    s.text(640, 580, "Permisos por operación", 22, MUTED, 600)
    s.curve(715, 450, 830, 450)
    s.gear(920, 450, 80)
    s.text(920, 580, "FastAPI · Hermes", 22, MUTED, 600)
    s.db(920, 760, 150, 100); s.text(920, 860, "MariaDB · auditoría", 22, MUTED, 600)
    s.line(920, 600, 920, 705, dash="8 8")
    for i, y in enumerate([250, 450, 650]):
        s.curve(1000, 450, 1230, y)
        s.server(1300, y, 120, 120, ["Linux", "Linux", "Windows Server"][i], units=2)
    s.chip(1300, 820, "SSH · SFTP controlado", size=20)
    return s.svg("Hermes: administración segura de servidores mediante mensajería")


def soc():
    s = S(PAL["SEGTI"])
    s.chip(800, 70, "SOC con Wazuh · detección y respuesta")
    s.monitor(800, 430, 380, 250, kind="radar", label="Consola SOC (Wazuh)")
    for (x, y, t) in [(220, 260, "Linux"), (220, 620, "Windows"), (1380, 620, "Linux")]:
        s.server(x, y, 110, 130, t, units=2)
        s.curve(x + (60 if x < 800 else -60), y, 800 + (-190 if x < 800 else 190), 430, dash="9 9")
    s.add(f'<circle cx="1380" cy="250" r="56" fill="#FEF2F2" stroke="{ALERT}" stroke-width="4"/>')
    s.add(f'<path d="M1380,218 L1408,270 L1352,270 Z" fill="none" stroke="{ALERT}" stroke-width="5" stroke-linejoin="round"/>')
    s.add(f'<line x1="1380" y1="236" x2="1380" y2="254" stroke="{ALERT}" stroke-width="5" stroke-linecap="round"/>')
    s.text(1380, 345, "Ataque simulado", 22, MUTED, 600)
    s.arrow(1320, 270, 1010, 360, ALERT, 4, "10 10")
    s.shield(1060, 330, 0.55, mark="check")
    s.chat(800, 790, 240, 80, lines=2, tail="left", fill=PAL["SEGTI"]["xl"])
    s.text(1010, 798, "Alerta a Telegram", 22, MUTED, 600, anchor="start")
    s.line(800, 615, 800, 745, dash="8 8")
    return s.svg("Centro de Operaciones de Seguridad con Wazuh")


def waf():
    s = S(PAL["SEGTI"])
    s.chip(800, 70, "Nginx + ModSecurity (OWASP CRS) + Keepalived")
    s.globe(150, 450, 70, label="Internet")
    for i, (y, bad) in enumerate([(300, False), (400, True), (500, False), (600, True)]):
        s.arrow(230, 450, 440, y, ALERT if bad else PAL["SEGTI"]["c"], 4, "10 9" if bad else None)
    s.wall(540, 450, 130, 330, label="WAF · ModSecurity")
    s.xmark(470, 400); s.xmark(470, 600)
    s.curve(605, 450, 740, 330); s.curve(605, 450, 740, 570)
    s.server(820, 330, 130, 130, "Nginx 01 (activo)", units=2)
    s.server(820, 590, 130, 130, "Nginx 02 (respaldo)", units=2)
    s.add(f'<rect x="980" y="420" width="140" height="64" rx="32" fill="{PAL["SEGTI"]["c"]}"/>')
    s.text(1050, 461, "VIP", 26, "#FFFFFF", 800)
    s.line(885, 330, 985, 440, dash="8 8"); s.line(885, 590, 985, 465, dash="8 8")
    s.text(1050, 520, "Keepalived", 22, MUTED, 600)
    for y in (300, 450, 600):
        s.curve(1120, 452, 1320, y)
        s.server(1390, y, 110, 110, units=2)
    s.text(1390, 700, "Aplicaciones backend", 22, MUTED, 600)
    return s.svg("Proxy inverso de alta disponibilidad con WAF")


def vpn():
    s = S(PAL["SEGTI"])
    s.chip(800, 70, "Comparación experimental de VPN")
    s.server(170, 400, 120, 150, "Sitio cliente")
    s.server(1080, 400, 120, 150, "Servidor VPN")
    for i, (y, t) in enumerate([(260, "WireGuard"), (400, "OpenVPN"), (540, "IPsec")]):
        s.add(f'<rect x="280" y="{y - 36}" width="690" height="72" rx="36" fill="{[PAL["SEGTI"]["l"], PAL["SEGTI"]["xl"], "#F1F5F9"][i]}" stroke="{PAL["SEGTI"]["c"] if i < 2 else "#334155"}" stroke-width="4"/>')
        s.line(320, y, 930, y, PAL["SEGTI"]["m"] if i < 2 else "#94A3B8", 4, "14 12")
        s.add(f'<rect x="{625 - len(t) * 8 - 24}" y="{y - 22}" width="{len(t) * 16 + 48}" height="44" rx="22" fill="#FFFFFF"/>')
        s.text(625, y + 9, t, 26, PAL["SEGTI"]["c"] if i < 2 else "#334155", 800)
    for y in (260, 400, 540):
        s.curve(230, 400, 282, y, PAL["SEGTI"]["c"], 4); s.curve(968, y, 1020, 400, PAL["SEGTI"]["c"], 4)
    s.lock(625, 690, 0.8); s.text(625, 790, "Cifrado y rendimiento · 30 clientes", 22, MUTED, 600)
    bx, by = 1230, 600
    s.line(bx, by, 1550, by, LINE, 4); s.line(bx, by, bx, 250, LINE, 4)
    for i, (v, c) in enumerate([(0.92, PAL["SEGTI"]["c"]), (0.58, PAL["SEGTI"]["m"]), (0.7, "#334155")]):
        s.add(f'<rect x="{bx + 30 + i * 100}" y="{by - 320 * v}" width="70" height="{320 * v}" rx="10" fill="{c}"/>')
    s.text(1390, 660, "Rendimiento medido", 22, MUTED, 600)
    return s.svg("Comparación de WireGuard, OpenVPN e IPsec")


def sqlha():
    s = S(PAL["SO1"])
    s.chip(800, 70, "SQL Server 2022 · Always On · WSFC")
    s.add(f'<rect x="330" y="300" width="940" height="400" rx="34" fill="none" stroke="{PAL["SO1"]["m"]}" stroke-width="4" stroke-dasharray="14 12"/>')
    s.chip(500, 300, "Clúster de Windows (WSFC)", fill="#FFFFFF", size=22)
    for u in (0, 1, 2):
        s.user(140 + u * 80, 200, 0.8)
    s.text(220, 290, "Aplicaciones", 22, MUTED, 600)
    s.add(f'<rect x="680" y="140" width="240" height="70" rx="35" fill="{PAL["SO1"]["c"]}"/>')
    s.text(800, 184, "Listener", 28, "#FFFFFF", 800)
    s.arrow(300, 180, 670, 175)
    s.curve(760, 210, 560, 380, horiz=False, color=PAL["SO1"]["c"])
    s.curve(840, 210, 1040, 380, horiz=False, dash="10 10")
    for x, lab, prim in ((520, "Réplica principal", True), (1080, "Réplica secundaria", False)):
        s.server(x - 70, 500, 110, 160, units=3)
        s.db(x + 75, 500, 130, 120)
        s.chip(x, 640, lab, fill=PAL["SO1"]["c"] if prim else PAL["SO1"]["l"], color="#FFFFFF" if prim else PAL["SO1"]["c"], size=20)
    s.arrow(660, 470, 940, 470, width=5); s.arrow(940, 520, 660, 520, PAL["SO1"]["m"], 4, "10 8")
    s.text(800, 450, "Síncrona", 22, PAL["SO1"]["c"], 800)
    s.server(800, 800, 100, 100, units=2)
    s.text(930, 795, "Dominio · DNS · testigo de quórum", 22, MUTED, 600, anchor="start")
    s.line(800, 700, 800, 750, dash="8 8")
    s.chip(1420, 180, "Conmutación automática", size=20)
    return s.svg("Alta disponibilidad de SQL Server con Always On")


def reteque():
    s = S(PAL["SO2"])
    s.chip(800, 70, "RETEQUE-OS · pedidos multicanal con n8n")
    s.phone(150, 300, label=None); s.text(150, 440, "App y WhatsApp", 22, MUTED, 600)
    s.globe(150, 650, 60, label="Tienda web")
    s.cloud(840, 440, 2.2, fill="#FFFFFF")
    s.chip(560, 225, "AWS · Linux", size=22)
    s.curve(215, 300, 455, 440); s.curve(215, 650, 455, 470)
    s.lock(490, 455, 0.7); s.text(490, 528, "Caddy · HTTPS", 20, MUTED, 600)
    for (x, y) in [(640, 440), (740, 370), (740, 510), (840, 440)]:
        s.add(f'<rect x="{x - 36}" y="{y - 28}" width="72" height="56" rx="14" fill="{PAL["SO2"]["l"]}" stroke="{PAL["SO2"]["c"]}" stroke-width="4"/>')
    for a, b in [((676, 440), (704, 370)), ((676, 440), (704, 510)), ((776, 370), (804, 440)), ((776, 510), (804, 440))]:
        s.line(a[0], a[1], b[0], b[1], PAL["SO2"]["c"], 4)
    s.line(525, 455, 604, 440, width=4)
    s.text(740, 322, "Flujos n8n", 24, PAL["SO2"]["c"], 800)
    s.node(980, 440, 58, fill=PAL["SO2"]["xl"]); s.spark(980, 440, 32)
    s.text(980, 530, "Agente de IA", 22, MUTED, 600)
    s.line(876, 440, 922, 440, width=5)
    s.db(1150, 330, 110, 90); s.text(1150, 405, "Supabase", 20, MUTED, 600)
    s.curve(1036, 420, 1095, 335)
    for k in range(3):
        s.add(f'<rect x="{1100 + k * 40}" y="455" width="32" height="32" rx="6" fill="{PAL["SO2"]["c"] if k == 1 else PAL["SO2"]["m"]}"/>')
    s.text(1158, 520, "Docker Compose", 20, MUTED, 600)
    s.monitor(1470, 300, 200, 130, kind="bars", label="Panel de pedidos")
    s.curve(1205, 330, 1370, 300, color=PAL["SO2"]["c"])
    s.chat(1470, 650, 210, 86, lines=2, tail="right", fill=PAL["SO2"]["xl"]); s.text(1470, 740, "Despacho", 22, MUTED, 600)
    s.curve(1205, 470, 1365, 650, color=PAL["SO2"]["c"])
    return s.svg("RETEQUE-OS: pedidos multicanal con n8n en AWS")


COVERS = {
    "cluster-ha-6-nodos-wsfc": cluster, "monitor-rdp-windows": rdp, "chatbot-rag-mcp-projectsevera": rag,
    "portal-academico-iis-nlb-adds": portal, "kubernetes-ha-k0s-6-vps": k8s, "wazuh-siem-xdr-5-nodos-azure": wazuh_azure,
    "cinco-nodos-hermes-openclaw": hermes_so2, "rustdesk-logs-conexion-remota": rustdesk,
    "hermes-administracion-segura-mensajeria": hermes_segti, "soc-wazuh": soc,
    "waf-nginx-modsecurity-ha": waf, "vpn-wireguard-openvpn-ipsec": vpn,
    "sqlserver-always-on-ha": sqlha, "reteque-os-n8n-aws": reteque,
}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for slug, fn in COVERS.items():
        (OUT / f"{slug}.svg").write_text(fn(), encoding="utf-8")
    print(f"{len(COVERS)} portadas en {OUT}")
