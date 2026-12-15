"""Convert matthieurobin/open-fuji-recipes (Apache-2.0) recipes.js into Film Dial's recipe format.

Usage: python3 -I scripts/import-open-fuji-recipes.py path/to/recipes.js > data/recipes.json
"""
import json, re, sys, unicodedata

FILMS = {
    'PROVIA/Standard': 'provia', 'VELVIA/Vivid': 'velvia', 'ASTIA/Soft': 'astia',
    'Classic Chrome': 'classic-chrome', 'Pro Neg Hi': 'pro-neg-hi', 'Pro Neg Std': 'pro-neg-std',
    'Classic Neg': 'classic-neg', 'ETERNA/Cinema': 'eterna',
    'ACROS': 'acros', 'ACROS +Y': 'acros-ye', 'ACROS +R': 'acros-r', 'ACROS +G': 'acros-g',
    'ACROS +B': 'acros-g',  # source typo, treated as green filter
    'MONOCHROME': 'monochrome', 'MONOCHROME +Y': 'monochrome-ye', 'MONOCHROME +R': 'monochrome-r',
    'MONOCHROME +G': 'monochrome-g', 'SEPIA': 'sepia',
}
WB = {'auto': 'auto', 'daylight': 'daylight', 'shade': 'shade', 'fl light 1': 'fluorescent-1',
      'fl light 2': 'fluorescent-2', 'fl light 3': 'fluorescent-3', 'incandescent': 'incandescent',
      'underwater': 'underwater', 'c1': 'custom'}
DR = {'DR100': 'DR100', 'DR200': 'DR200', 'DR400': 'DR400', 'AUTO': 'auto', 'WEAK': 'drp-weak', 'STRONG': 'drp-strong'}
EV = {'0': '0', '+1/3': '+1/3', '+2/3': '+2/3', '+1/1': '+1', '-1/3': '-1/3', '-1/1': '-1'}

def slugify(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

src = open(sys.argv[1], encoding='utf-8').read()
body = re.sub(r',\s*([\]}])', r'\1', src[src.index('['):].strip().rstrip(';'))
out = []
for r in json.loads(body):
    g = r['grain'].split()
    wb = r['wb'].strip().lower()
    wbobj = {'mode': 'kelvin', 'kelvin': int(wb[:-1])} if re.fullmatch(r'\d+k', wb) else {'mode': WB[wb]}
    wbobj.update({'red': int(r['wbr']), 'blue': int(r['wbb'])})
    name = r['name'].strip()
    out.append({
        'id': f"ofr-{r['id']}",
        'slug': f"{slugify(name)}-{slugify(r['creator'])}-{r['id']}",
        'name': name,
        'creator': r['creator'].strip(),
        'designedFor': int(r['sensor']),
        'type': 'bw' if r['type'] == 'blackWhite' else 'color',
        'film': FILMS[r['film']],
        'grain': {'strength': g[0], 'size': ('large' if len(g) > 1 else None)},
        'colorChrome': r['ccfx'],
        'colorChromeBlue': r['ccfxb'],
        'whiteBalance': wbobj,
        'dynamicRange': DR[r['dr']],
        'highlight': int(r['h-tone']), 'shadow': int(r['s-tone']),
        'color': int(r['color']), 'sharpness': int(r['sharp']),
        'noiseReduction': int(r['nr']), 'clarity': int(r['clarity']),
        'exposure': EV[str(r['ev'])],
        'source': 'open-fuji-recipes',
    })
out.sort(key=lambda x: (x['name'].lower(), x['creator'].lower()))
json.dump(out, sys.stdout, indent=1, ensure_ascii=False)
