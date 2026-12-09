"""Build the Edinburgh palettes: the AISHED brand colours merged into the Crozier palettes.

Run from anywhere:  python3 tools/palettes/build_edinburgh_palettes.py

Writes
  css/palette.css                   site tokens (:root), loaded by every page
  tools/palettes/edinburgh-palettes.css   :root tokens + gradient presets + grain
  tools/palettes/edinburgh-palettes.json  design tokens and grain-studio presets
  tools/palettes/edinburgh-palettes.gpl   GIMP / Inkscape / Krita palette
  tools/palettes/edinburgh-palettes.svg   swatch sheet for Figma / Illustrator / Inkscape

Five palettes, five colours each, in fixed roles: light, shadow, anchor, highlight, accent.
A palette may also list supporting colours (Meadows: holyrood, the button green).
All 14 brand colours are used (hex unchanged) under Scottish / Edinburgh names; the other
slots are Crozier colours retuned to the Instagram posts (../AISHED branding/Instagram Posts),
or a saturated accent.

Brand colour renames:
  forest -> holyrood   grass -> links     olive -> tartan   fern  -> braid
  sage   -> inverleith saltire -> saltire mist  -> haar      navy  -> kelpie
  oak    -> coo           gold  -> hogmanay  straw -> lothian rust  -> portobello
  blush  -> unicorn      chalk -> harl
"""
import json
from pathlib import Path

PREFIX = "edinburgh"

GRAIN_URL = (
    "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E"
    "%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' "
    "stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"
)


def hex_to_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def contrast_text(h):
    r, g, b = hex_to_rgb(h)
    lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
    return "#1A1A1A" if lum > 0.58 else "#FAF7F0"


ROOT = Path(__file__).resolve().parent
OUT = "edinburgh-palettes"

ROLES = ["light", "shadow", "anchor", "highlight", "accent"]


def entries(p):
    """(role, name, hex, note, source) for the five roles, then any supporting colours."""
    out = [(role, *p[role]) for role in ROLES]
    out += [("support", *c) for c in p.get("support", [])]
    return out

# Each role: (name, hex, note, source). The preset paints light as the background,
# then blobs of shadow, anchor and highlight at (x%, y%, size%).
PALETTES = [
    {
        "id": "meadows",
        "name": "Meadows",
        "source": "Hillside grasses below the Crags, Holyrood Park lawns and the brand greens",
        "light": ("inverleith", "#CFE3C9", "Pale green: light blobs (Botanic Garden lawns)", "brand: sage"),
        "shadow": ("tartan", "#4E5F25", "Deep olive: the green of a hunting tartan", "brand: olive"),
        "anchor": ("moss", "#5B7A46", "Mid green of the hillside grasses", "crozier"),
        "highlight": ("braid", "#8DAA7C", "Light field green (Braid Hills)", "brand: fern"),
        "accent": ("links", "#26901E", "Logo disc green (Bruntsfield Links)", "brand: grass"),
        "support": [
            ("holyrood", "#017744", "Logo ring green: buttons; 5.1:1 with harl text", "brand: forest"),
        ],
        "blobs": {"shadow": (82, 18, 62), "anchor": (22, 72, 58), "highlight": (60, 85, 55)},
    },
    {
        "id": "castle-rock",
        "name": "Castle Rock",
        "source": "Blue-grey shadows on the Castle and tenement roofs, haar off the Forth, the Saltire",
        "light": ("haar", "#D2D2D2", "Brand grey: page ground and nav bar", "brand: mist"),
        "shadow": ("kelpie", "#213261", "Brand dark blue: deep water", "brand: navy"),
        "anchor": ("loch", "#586C7C", "Grey-blue castle stone", "crozier, as the posts"),
        "highlight": ("firth", "#8FA1B0", "Pale blue-grey sky", "crozier, as the posts"),
        "accent": ("saltire", "#005EB8", "Scotland flag blue: focus ring", "brand: saltire"),
        "blobs": {"shadow": (80, 20, 64), "anchor": (25, 42, 58), "highlight": (68, 82, 56)},
    },
    {
        "id": "old-town",
        "name": "Old Town",
        "source": "Sunlit Old Town stone, gilded crests on the Royal Mile and the brand's shed browns",
        "light": ("cairngorm", "#E6E5D6", "Pale cream (the Cairngorms under snow)", "crozier, as the posts"),
        "shadow": ("coo", "#945B0E", "Brand oak (shed outline): a Highland coo's coat", "brand: oak"),
        "anchor": ("hogmanay", "#B8860B", "Brand gold (roof): Hogmanay fireworks", "brand: gold"),
        "highlight": ("lothian", "#D4AF60", "Brand straw (shed walls): Lothian barley fields", "brand: straw"),
        "accent": ("gorse", "#C99A1A", "The posts' gold, saturated: gorse in flower on Arthur's Seat", "accent"),
        "blobs": {"shadow": (75, 80, 58), "anchor": (85, 22, 62), "highlight": (25, 30, 55)},
    },
    {
        "id": "salisbury-crags",
        "name": "Salisbury Crags",
        "source": "Red-brown rock face of the Crags, the Radical Road and the brand's terracotta and pink",
        "light": ("unicorn", "#D9BDBA", "Brand field pink: Scotland's unicorn", "brand: blush"),
        "shadow": ("craigleith", "#663826", "Dark stone (Craigleith Quarry)", "crozier"),
        "anchor": ("hutton", "#A8684B", "Red-brown rock face (Hutton's Section on the Crags)", "crozier"),
        "highlight": ("portobello", "#BF9580", "Brand field terracotta: Portobello's brick promenade", "brand: rust"),
        "accent": ("lothians", "#9E2A2B", "Oxblood: red Lothian brick and pantiles", "accent"),
        "blobs": {"shadow": (78, 72, 60), "anchor": (22, 28, 60), "highlight": (65, 24, 56)},
    },
    {
        "id": "new-town",
        "name": "New Town",
        "source": "Georgian sandstone terraces, harled walls, chimney smoke over Queen Street",
        "light": ("harl", "#F4F4F0", "Brand tint: cards, button text (lime harling)", "brand: chalk"),
        "shadow": ("greyfriars", "#3E3B34", "Dark smoke-grey stone (Greyfriars Kirkyard)", "crozier"),
        "anchor": ("munro", "#7D6D52", "Weathered brown of a Munro's slopes", "crozier, as the posts"),
        "highlight": ("sandstone", "#C2BEA6", "Sunlit New Town sandstone", "crozier, as the posts"),
        "accent": ("heather", "#7A63B0", "Heather on the hills (the psych posts' lavender)", "accent"),
        "blobs": {"shadow": (20, 25, 60), "anchor": (76, 65, 60), "highlight": (50, 85, 55)},
    },
]

BRAND = {"forest", "grass", "olive", "fern", "sage", "saltire", "mist", "navy",
         "oak", "gold", "straw", "rust", "blush", "chalk"}


def check():
    seen, brand = set(), set()
    for p in PALETTES:
        for _, name, _, _, src in entries(p):
            assert name.isalpha() and name.islower(), f"colour names are one lower-case word: {name!r}"
            assert name not in seen, f"duplicate colour name: {name}"
            seen.add(name)
            if src.startswith("brand: "):
                brand.add(src[7:])
    assert brand == BRAND, f"brand colours missing: {BRAND - brand}"


def build_tokens():
    lines = [
        "/* Edinburgh palettes: AISHED brand colours merged into the Crozier palettes. */",
        "/* Generated by tools/palettes/build_edinburgh_palettes.py; edit that, not this. */",
        "",
        ":root {",
    ]
    for i, p in enumerate(PALETTES):
        if i:
            lines.append("")
        lines.append(f"  /* {p['name']}: {p['source']} */")
        for role, name, hx, note, _ in entries(p):
            lines.append(f"  --{PREFIX}-{name}: {hx};".ljust(37) + f"/* {role.title()}: {note} */")
    lines += ["}", ""]
    return "\n".join(lines)


def build_css():
    lines = build_tokens().split("\n") + [
        ".grainy-bg {",
        "  position: relative;",
        "  overflow: hidden;",
        "}",
        ".grainy-bg::after {",
        '  content: "";',
        "  position: absolute;",
        "  inset: 0;",
        "  pointer-events: none;",
        "  opacity: 0.35;",
        "  mix-blend-mode: overlay;",
        f"  background-image: {GRAIN_URL};",
        "}",
        "",
    ]
    for p in PALETTES:
        grads = ",\n    ".join(
            f"radial-gradient(circle at {x}% {y}%, {p[role][1]} 0%, transparent {size}%)"
            for role, (x, y, size) in p["blobs"].items()
        )
        lines += [
            f"/* {p['name']}: {' / '.join(p[r][0] for r in ROLES)} */",
            f".preset-{p['id']} {{",
            f"  background-color: {p['light'][1]};",
            f"  background-image:\n    {grads};",
            "}",
            "",
        ]
    return "\n".join(lines)


def build_json():
    data = {
        "collection": "Edinburgh Palettes",
        "sourceArtwork": "William Crozier, Edinburgh (from Salisbury Crags), c. 1927, merged with the AISHED brand",
        "roles": ROLES,
        "palettes": [
            {
                "id": p["id"],
                "name": p["name"],
                "source": p["source"],
                "base": p["light"][1],
                "colors": {
                    role: {"name": p[role][0], "token": f"--{PREFIX}-{p[role][0]}", "hex": p[role][1],
                           "note": p[role][2], "from": p[role][3]}
                    for role in ROLES
                },
                "support": [
                    {"name": n, "token": f"--{PREFIX}-{n}", "hex": hx, "note": note, "from": src}
                    for n, hx, note, src in p.get("support", [])
                ],
                "blobs": [
                    {"x": x, "y": y, "color": p[role][1], "name": p[role][0], "size": size}
                    for role, (x, y, size) in p["blobs"].items()
                ],
            }
            for p in PALETTES
        ],
    }
    return json.dumps(data, indent=2) + "\n"


def build_gpl():
    lines = ["GIMP Palette", "Name: Edinburgh Palettes", "Columns: 5",
             "# AISHED brand merged into William Crozier, Edinburgh (from Salisbury Crags), c. 1927"]
    for p in PALETTES:
        for role, name, hx, _, _ in entries(p):
            r, g, b = hex_to_rgb(hx)
            lines.append(f"{r:3d} {g:3d} {b:3d}\t{name} ({p['name']}: {role})")
    return "\n".join(lines) + "\n"


def build_svg():
    width, pad, gap = 1160, 40, 16
    header_h, row_h, swatch_h = 105, 150, 78
    height = header_h + len(PALETTES) * row_h + pad
    font = '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif'
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">',
        '  <rect width="100%" height="100%" fill="#FAF7F0"/>',
        "  <style>",
        f"    .title {{ font: 700 24px {font}; fill: #1A1A1A; }}",
        f"    .subtitle {{ font: 400 13px {font}; fill: #5A554C; }}",
        f"    .pname {{ font: 600 16px {font}; fill: #1A1A1A; }}",
        f"    .psrc {{ font: 400 12px {font}; fill: #6B655B; }}",
        "    .name { font: 600 14px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }",
        f"    .hex {{ font: 400 11px {font}; opacity: 0.85; }}",
        f"    .tag {{ font: 400 10px {font}; opacity: 0.75; }}",
        "  </style>",
        f'  <text x="{pad}" y="48" class="title">Edinburgh Palettes</text>',
        f'  <text x="{pad}" y="72" class="subtitle">Light, shadow, anchor, highlight, accent, then supporting colours. AISHED brand colours merged into the Crozier palettes. Each colour is --{PREFIX}-&lt;name&gt;.</text>',
        f'  <line x1="{pad}" y1="90" x2="{width - pad}" y2="90" stroke="#DDD6C7" stroke-width="1"/>',
    ]
    cols = max(len(entries(p)) for p in PALETTES)
    sw = (width - 2 * pad - gap * (cols - 1)) / cols
    for idx, p in enumerate(PALETTES):
        y0 = header_h + idx * row_h + 18
        parts.append(f'  <text x="{pad}" y="{y0}" class="pname">{p["name"]}</text>')
        parts.append(f'  <text x="{pad}" y="{y0 + 18}" class="psrc">{p["source"]}</text>')
        sy = y0 + 30
        for i, (role, name, hx, _, src) in enumerate(entries(p)):
            sx = pad + i * (sw + gap)
            tc = contrast_text(hx)
            tag = role + (" · brand" if src.startswith("brand") else "")
            parts.append(f'  <rect x="{sx:.1f}" y="{sy}" width="{sw:.1f}" height="{swatch_h}" rx="8" fill="{hx}" stroke="#00000018" stroke-width="1"/>')
            parts.append(f'  <text x="{sx + 12:.1f}" y="{sy + 30}" class="name" fill="{tc}">{name}</text>')
            parts.append(f'  <text x="{sx + 12:.1f}" y="{sy + 48}" class="hex" fill="{tc}">{hx}</text>')
            parts.append(f'  <text x="{sx + 12:.1f}" y="{sy + 66}" class="tag" fill="{tc}">{tag}</text>')
    parts.append("</svg>")
    return "\n".join(parts) + "\n"


def main():
    check()
    for ext, text in [("css", build_css()), ("json", build_json()), ("gpl", build_gpl()), ("svg", build_svg())]:
        path = ROOT / f"{OUT}.{ext}"
        path.write_text(text, encoding="utf-8")
        print(f"wrote tools/palettes/{path.name} ({len(text.encode())} bytes)")
    site = ROOT.parent.parent / "css" / "palette.css"
    site.write_text(build_tokens(), encoding="utf-8")
    print(f"wrote css/palette.css ({site.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
