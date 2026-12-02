"""Calques provisoires des personnages (A3), au format définitif.

    python3 tools/doll/make_layers.py           # crée les calques qui manquent
    python3 tools/doll/make_layers.py --force   # régénère tout (écrase aussi les calques dessinés à la main)

Chaque calque est une image de 96×34 px : six cases de 16×34, une par morceau du pantin,
dans l'ordre CASES. Le personnage est dessiné de face (3/4), les pieds en bas de la case,
le corps centré sur x = 8. Les pixels gris (r = g = b) sont recolorés par le jeu selon la
couleur choisie (rampe à 4 tons : contour, ombre, base, lumière) ; les pixels colorés
gardent leur couleur. Un artiste peut remplacer n'importe quel fichier par le sien, dans le
même format : le jeu le reprend tel quel (voir art/doll/README.md).
"""
import json, os
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.normpath(os.path.join(ICI, '..', '..', 'src', 'assets', 'doll'))
CASES = ['jambeG', 'jambeD', 'brasArriere', 'buste', 'tete', 'brasAvant']
W, H = 16, 34
O, S, B, L = 50, 105, 165, 225          # contour, ombre, base, lumière
YEUX = (22, 20, 34)                       # couleur fixe (pas recolorée)
SEMELLE = (226, 222, 212)

# Squelette : articulations (en pixels de la case), main du bras avant, pieds.
SQUELETTE = dict(h=H, w=W, pieds=[8, 34], main=[12.5, 20.5], repos=90, pivots={
    'tete': [8, 8.5], 'buste': [8, 20], 'brasArriere': [3, 9.5], 'brasAvant': [12.5, 9.5], 'jambeG': [6, 20], 'jambeD': [10, 20]})

class Calque:
    def __init__(s): s.img = Image.new('RGBA', (W * 6, H), (0, 0, 0, 0)); s.px = s.img.load()
    def p(s, case, x, y, v):
        if 0 <= x < W and 0 <= y < H:
            c = (v, v, v, 255) if isinstance(v, int) else (*v, 255)
            s.px[CASES.index(case) * W + x, y] = c
    def r(s, case, x0, y0, x1, y1, v):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.p(case, x, y, v)

def jambes(c, y0, y1, ext=0, poche=False, genou=False):
    c.r('jambeG', 4 - ext, y0, 7, y1, B); c.r('jambeG', 4 - ext, y0, 4 - ext, y1, S); c.r('jambeG', 7, y0, 7, y1, S)
    c.r('jambeD', 8, y0, 11 + ext, y1, B); c.r('jambeD', 11 + ext, y0, 11 + ext, y1, L)
    if poche: c.r('jambeG', 5, 24, 5, 25, L); c.r('jambeD', 10, 24, 10, 25, L)
    if genou: c.r('jambeG', 5, 27, 6, 27, S); c.r('jambeD', 9, 27, 10, 27, S)

def bras(c, y0, y1, ext=0):
    c.r('brasArriere', 2 - ext, y0, 3, y1, B); c.r('brasArriere', 2 - ext, y0, 2 - ext, y1, S)
    c.r('brasAvant', 12, y0, 13 + ext, y1, B); c.r('brasAvant', 13 + ext, y0, 13 + ext, y1, L)

V = {}
def calque(slot, nom):
    def deco(f):
        c = Calque(); f(c); V.setdefault(slot, {})[nom] = c; return f
    return deco

# ---- corps (couleur de peau) ----
@calque('corps', 'standard')
def _(c):
    c.r('tete', 6, 1, 9, 1, B); c.r('tete', 5, 2, 10, 6, B); c.r('tete', 6, 7, 9, 7, B)   # tête aux coins arrondis
    c.r('tete', 5, 2, 5, 6, S); c.r('tete', 10, 2, 10, 5, L)
    c.p('tete', 7, 4, YEUX); c.p('tete', 9, 4, YEUX); c.p('tete', 8, 6, S)
    c.r('tete', 7, 8, 8, 8, S)                                                           # cou
    c.r('buste', 4, 9, 11, 10, B); c.r('buste', 5, 11, 10, 19, B); c.r('buste', 5, 11, 5, 19, S)
    bras(c, 10, 20); c.r('brasArriere', 2, 19, 3, 20, L); c.r('brasAvant', 12, 19, 13, 20, L)
    c.r('jambeG', 5, 20, 7, 33, B); c.r('jambeG', 5, 20, 5, 33, S); c.r('jambeD', 8, 20, 10, 33, B); c.r('jambeD', 10, 20, 10, 33, L)

# ---- visage (par-dessus la peau) ----
@calque('visage', 'cicatrice')
def _(c): c.p('tete', 9, 3, (122, 46, 46)); c.p('tete', 9, 5, (122, 46, 46)); c.p('tete', 10, 6, (122, 46, 46)); c.p('tete', 8, 4, (150, 70, 66))
@calque('visage', 'barbe')
def _(c): c.r('tete', 5, 5, 5, 6, B); c.r('tete', 10, 5, 10, 6, B); c.r('tete', 6, 7, 9, 7, B); c.r('tete', 6, 6, 7, 6, B); c.r('tete', 9, 6, 9, 6, B); c.r('tete', 6, 7, 9, 7, S)
@calque('visage', 'bouc')
def _(c): c.r('tete', 7, 7, 9, 7, B); c.p('tete', 8, 7, S); c.p('tete', 7, 5, B); c.p('tete', 9, 5, B)
@calque('visage', 'tatouage')
def _(c): c.p('tete', 10, 3, B); c.p('tete', 10, 4, L); c.p('tete', 9, 6, B); c.p('tete', 10, 6, B); c.p('tete', 6, 3, S)

# ---- bas ----
@calque('bas', 'pantalon')
def _(c): jambes(c, 19, 31); c.r('buste', 4, 18, 11, 19, B); c.r('buste', 4, 19, 11, 19, O)
@calque('bas', 'cargo')
def _(c): jambes(c, 19, 31, poche=True, genou=True); c.r('buste', 4, 18, 11, 19, B); c.r('buste', 4, 19, 11, 19, O); c.p('buste', 8, 19, L)
@calque('bas', 'short')
def _(c): jambes(c, 19, 25); c.r('buste', 4, 18, 11, 19, B); c.r('buste', 4, 19, 11, 19, O)

# ---- chaussures ----
@calque('chaussures', 'bottes')
def _(c):
    c.r('jambeG', 3, 29, 7, 33, B); c.r('jambeG', 4, 29, 7, 29, L); c.r('jambeG', 3, 33, 7, 33, O)
    c.r('jambeD', 8, 29, 12, 33, B); c.r('jambeD', 8, 29, 11, 29, L); c.r('jambeD', 8, 33, 12, 33, O)
@calque('chaussures', 'baskets')
def _(c):
    c.r('jambeG', 3, 31, 7, 32, B); c.r('jambeG', 3, 33, 7, 33, SEMELLE)
    c.r('jambeD', 8, 31, 12, 32, B); c.r('jambeD', 8, 33, 12, 33, SEMELLE)

# ---- haut ----
@calque('haut', 'tshirt')
def _(c): c.r('buste', 4, 9, 11, 18, B); c.r('buste', 4, 9, 4, 18, S); c.r('buste', 11, 9, 11, 18, L); c.r('buste', 7, 9, 8, 9, S); bras(c, 10, 13)
@calque('haut', 'debardeur')
def _(c): c.r('buste', 5, 10, 10, 18, B); c.r('buste', 5, 10, 5, 18, S); c.r('buste', 6, 9, 6, 9, B); c.r('buste', 9, 9, 9, 9, B); c.r('buste', 7, 10, 8, 10, S)
@calque('haut', 'sweat')
def _(c): c.r('buste', 4, 9, 11, 18, B); c.r('buste', 4, 9, 4, 18, S); c.r('buste', 11, 9, 11, 18, L); c.r('buste', 6, 15, 9, 16, S); bras(c, 10, 18); c.r('brasArriere', 2, 18, 3, 18, S); c.r('brasAvant', 12, 18, 13, 18, S)

# ---- veste ----
def veste(c, long=False):
    c.r('buste', 3, 9, 5, 19, B); c.r('buste', 3, 9, 3, 19, S); c.r('buste', 10, 9, 12, 19, B); c.r('buste', 12, 9, 12, 19, L)
    c.r('buste', 4, 8, 5, 8, B); c.r('buste', 10, 8, 11, 8, B); c.p('buste', 6, 9, S); c.p('buste', 9, 9, S)
    bras(c, 9, 18, ext=1); c.r('brasArriere', 1, 18, 3, 18, S); c.r('brasAvant', 12, 18, 14, 18, S)
    if long:
        c.r('jambeG', 3, 20, 5, 30, B); c.r('jambeG', 3, 20, 3, 30, S); c.r('jambeG', 3, 30, 5, 30, O)
        c.r('jambeD', 10, 20, 12, 30, B); c.r('jambeD', 12, 20, 12, 30, L); c.r('jambeD', 10, 30, 12, 30, O)
@calque('veste', 'blouson')
def _(c): veste(c)
@calque('veste', 'manteau')
def _(c): veste(c, long=True)

# ---- cheveux ----
@calque('cheveux', 'courts')
def _(c): c.r('tete', 5, 0, 10, 2, B); c.r('tete', 5, 0, 10, 0, S); c.r('tete', 5, 3, 5, 4, S); c.p('tete', 10, 3, B); c.r('tete', 7, 1, 9, 1, L)
@calque('cheveux', 'crete')
def _(c): c.r('tete', 7, 0, 8, 3, B); c.r('tete', 8, 0, 8, 2, L); c.r('tete', 5, 2, 5, 3, O); c.r('tete', 10, 2, 10, 3, O)
@calque('cheveux', 'longs')
def _(c): c.r('tete', 4, 0, 11, 2, B); c.r('tete', 4, 3, 5, 10, B); c.r('tete', 10, 3, 11, 9, B); c.r('tete', 4, 3, 4, 10, S); c.r('tete', 6, 1, 9, 1, L)
@calque('cheveux', 'chignon')
def _(c): c.r('tete', 5, 1, 10, 2, B); c.r('tete', 6, 0, 9, 0, S); c.r('tete', 7, -1, 8, 0, B); c.r('tete', 5, 3, 5, 4, S); c.r('tete', 7, 1, 9, 1, L)
@calque('cheveux', 'rase')
def _(c): c.r('tete', 6, 1, 9, 1, S)

# ---- accessoires ----
@calque('accessoire', 'lunettes')
def _(c): c.r('tete', 6, 4, 10, 4, B); c.p('tete', 7, 4, O); c.p('tete', 9, 4, O); c.p('tete', 5, 4, O)
@calque('accessoire', 'masque')
def _(c): c.r('tete', 6, 5, 10, 7, B); c.r('tete', 6, 5, 10, 5, L); c.p('tete', 7, 6, O); c.p('tete', 9, 6, O)
@calque('accessoire', 'tablier')
def _(c):
    c.r('buste', 5, 12, 10, 19, B); c.r('buste', 6, 11, 9, 11, B); c.r('buste', 5, 12, 5, 19, S)
    c.r('jambeG', 5, 20, 7, 27, B); c.r('jambeD', 8, 20, 10, 27, B); c.r('jambeG', 5, 27, 7, 27, S); c.r('jambeD', 8, 27, 10, 27, S)
    c.p('buste', 7, 15, (122, 0, 16)); c.p('buste', 8, 16, (138, 0, 16)); c.p('jambeD', 9, 23, (110, 0, 14))
@calque('accessoire', 'bandana')
def _(c): c.r('tete', 5, 2, 10, 2, B); c.r('tete', 4, 3, 4, 4, S); c.p('tete', 10, 2, L)

# ---- implants visibles ----
@calque('implant', 'kiroshi')
def _(c): c.p('tete', 7, 4, L); c.p('tete', 9, 4, L); c.p('tete', 10, 4, B)
@calque('implant', 'visiere')
def _(c): c.r('tete', 5, 3, 10, 4, B); c.r('tete', 5, 3, 10, 3, L)
@calque('implant', 'plaques')
def _(c): c.r('tete', 9, 2, 10, 6, B); c.p('tete', 10, 3, L); c.p('tete', 9, 5, S)
@calque('implant', 'mantis')
def _(c): c.r('brasAvant', 12, 13, 13, 19, B); c.r('brasAvant', 13, 13, 13, 19, L); c.r('brasArriere', 2, 13, 3, 19, B); c.r('brasArriere', 2, 13, 2, 19, S)

NOMS = {'corps': 'Corps', 'visage': 'Visage', 'bas': 'Bas', 'chaussures': 'Chaussures', 'haut': 'Haut', 'veste': 'Veste', 'cheveux': 'Cheveux', 'accessoire': 'Accessoire', 'implant': 'Implant visible'}
ORDRE = ['corps', 'visage', 'bas', 'chaussures', 'haut', 'veste', 'cheveux', 'accessoire', 'implant']

def main():
    os.makedirs(SORTIE, exist_ok=True)
    import sys
    force = '--force' in sys.argv   # sans --force, un fichier déjà là (peut-être dessiné à la main) n'est pas écrasé
    for slot, vs in V.items():
        for nom, c in vs.items():
            f = os.path.join(SORTIE, f'{slot}-{nom}.png')
            if force or not os.path.exists(f): c.img.save(f)
    data = dict(format=1, cases=CASES, case=[W, H], tons=dict(contour=O, ombre=S, base=B, lumiere=L), squelette=SQUELETTE,
                ordre=ORDRE, noms=NOMS, variantes={s: list(V.get(s, {})) for s in ORDRE})
    with open(os.path.join(SORTIE, 'doll.json'), 'w') as f: json.dump(data, f, indent=1, ensure_ascii=False)
    print({s: list(v) for s, v in V.items()})

if __name__ == '__main__':
    main()
