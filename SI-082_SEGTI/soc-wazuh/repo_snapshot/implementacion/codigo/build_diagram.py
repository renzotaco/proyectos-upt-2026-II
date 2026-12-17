import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
import sys

fig, ax = plt.subplots(figsize=(11, 7))
ax.set_xlim(0, 11)
ax.set_ylim(0, 7)
ax.axis("off")

def box(x, y, w, h, text, color="#2C3E50", textcolor="white", fontsize=10):
    rect = mpatches.FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.05,rounding_size=0.08",
                                    linewidth=1.4, edgecolor="#1a252f", facecolor=color)
    ax.add_patch(rect)
    ax.text(x + w/2, y + h/2, text, ha="center", va="center", fontsize=fontsize,
            color=textcolor, weight="bold", linespacing=1.4)
    return (x + w/2, y, x + w/2, y + h)

def arrow(p1, p2, label=None, color="#555"):
    ax.annotate("", xy=p2, xytext=p1,
                arrowprops=dict(arrowstyle="-|>", color=color, lw=1.6))
    if label:
        mx, my = (p1[0]+p2[0])/2, (p1[1]+p2[1])/2
        ax.text(mx+0.15, my, label, fontsize=8, color="#333")

# Título
ax.text(5.5, 6.7, "Arquitectura de red — Proyecto SOC Wazuh (172.30.105.0/24)",
        ha="center", fontsize=13, weight="bold")

# SIEM central
siem_top = box(4.3, 4.6, 2.4, 1.1, "SIEM-WAZUH-POC\n172.30.105.150\nmanager / indexer / dashboard", color="#154360")

# Agentes
c2 = box(0.5, 2.6, 2.2, 1.0, "CLIENTE2-LINUX-WEB\n172.30.105.152\napp web (FIM)", color="#1b4f72")
c3 = box(0.5, 0.8, 2.2, 1.0, "CLIENTE3-LINUX-ENDPOINT\n172.30.105.153\nendpoint (FIM/SCA)", color="#1b4f72")
win = box(8.3, 2.6, 2.2, 1.0, "IIS (Windows)\n172.30.105.154\nIIS + SQL Server", color="#1b4f72")
atk = box(8.3, 0.8, 2.2, 1.0, "ATACANTE-POC\n172.30.105.151\npruebas SQLi/XSS", color="#7b241c")

# Telegram
tg = box(4.3, 0.3, 2.4, 0.9, "Bot de Telegram\n(alertas + comandos)", color="#117864")

# Flechas agentes -> SIEM
arrow((c2[2], c2[3]-0.0 + 0.5), (siem_top[0]-0.3, 4.6+0.1), "1514/1515")
arrow((c3[2], c3[3]+0.9), (siem_top[0]-0.3, 4.6), "1514/1515")
arrow((win[0]-0.3, win[3]), (siem_top[2]+0.1, 4.6+0.1), "1514/1515")
arrow((atk[0]-0.1, atk[3]+0.3), (win[0]+0.3, win[1]), "ataques\nSQLi/XSS", color="#922b21")

# SIEM -> Telegram
arrow((siem_top[0], siem_top[1]), (tg[2], tg[3]+0.4), "alertas push")

ax.text(0.2, 5.9, "Red host-only VirtualBox\n172.30.105.0/24 (aislada del host)",
        fontsize=9, style="italic", color="#444")

plt.tight_layout()
plt.savefig(sys.argv[1], dpi=160, bbox_inches="tight")
print("OK")
