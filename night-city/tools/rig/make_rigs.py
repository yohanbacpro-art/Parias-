"""Fabrique les pantins articulés des personnages à partir de la planche 5 de Yohan.

    python3 tools/rig/make_rigs.py

Pour chaque personnage de la bande « Sprites – personnages » :
  1. détoure le sprite (fond sombre retiré, trous des vêtements sombres rebouchés) ;
  2. le découpe en six morceaux : jambe gauche, jambe droite, buste, bras arrière, bras avant, tête ;
  3. réduit le tout à la taille du jeu (HAUTEUR px) et note pour chaque morceau sa position
     et son articulation (cou, épaules, hanches).
Sorties : src/assets/rigs/<perso>-<morceau>.png et src/assets/rigs/rigs.json.
Le jeu anime ensuite les morceaux en direct (src/render/rigs.js).

Les coordonnées ci-dessous sont celles du sprite détouré, à sa taille d'origine (~41×103 px).
"""
import json, os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.normpath(os.path.join(ICI, '..', '..'))
PLANCHE = os.path.join(RACINE, 'art', 'planches', 'planche-5-sprites.png')  # bande « Sprites – personnages » de la planche 5
SORTIE = os.path.join(RACINE, 'src', 'assets', 'rigs')
BANDE = (0, 0, 440, 115)       # toute l'image : la bande des 7 personnages
HAUTEUR = 34                    # taille en jeu (les personnages dessinés en code font ~30 px)

# Découpe de chaque personnage, dans l'ordre de la planche.
#   tete : bas de la tête (y) ; bg/bd : le bras arrière est à x < bg, le bras avant à x >= bd ;
#   bras : (haut, bas) des bras ; buste : haut du buste ; hanche : y des hanches ; milieu : x qui sépare les jambes ;
#   axe : x du centre du corps (sous les pieds) ; repos : direction du bras avant au repos (90 = vers le bas, 0 = à l'horizontale)
PERSOS = {
 'soldat':  dict(tete=20, bg=12, bd=24, bras=(18, 44), buste=17, hanche=53, milieu=21, axe=22, repos=0, cou=(23, 20), epauleG=(11, 21), epauleD=(28, 24)),
 'punk':    dict(tete=21, bg=11, bd=32, bras=(20, 74), buste=19, hanche=57, milieu=20, axe=21, repos=90, cou=(21, 21), epauleG=(11, 23), epauleD=(31, 23)),
 'manteau': dict(tete=22, bg=9,  bd=31, bras=(19, 66), buste=19, hanche=58, milieu=18, axe=19, repos=90, cou=(20, 22), epauleG=(9, 23), epauleD=(30, 23)),
 'jaune':   dict(tete=20, bg=9,  bd=33, bras=(16, 80), buste=15, hanche=58, milieu=20, axe=21, repos=90, cou=(21, 20), epauleG=(9, 20), epauleD=(33, 20)),
 'tigre':   dict(tete=21, bg=10, bd=33, bras=(21, 82), buste=17, hanche=56, milieu=21, axe=21, repos=90, cou=(21, 20), epauleG=(9, 24), epauleD=(33, 24)),
 'blond':   dict(tete=24, bg=8,  bd=32, bras=(22, 66), buste=21, hanche=58, milieu=20, axe=20, repos=90, cou=(20, 24), epauleG=(8, 25), epauleD=(32, 25)),
 'chrome':  dict(tete=20, bg=9,  bd=31, bras=(18, 80), buste=17, hanche=56, milieu=19, axe=20, repos=90, cou=(20, 20), epauleG=(9, 21), epauleD=(31, 21)),
}

def detoure(bande):
    """Retire le fond (couleur des bords, par remplissage depuis les bords) et rebouche les trous."""
    a = np.array(bande.convert('RGB')).astype(int); h, w, _ = a.shape
    bords = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]); fond = np.median(bords, axis=0)
    plein = (np.sqrt(((a - fond) ** 2).sum(2)) > 22) | (a.mean(2) > 40)
    vu = np.zeros((h, w), bool); q = deque()
    for y in range(h):
        for x in (0, w - 1):
            if not plein[y, x] and not vu[y, x]: vu[y, x] = 1; q.append((y, x))
    for x in range(w):
        for y in (0, h - 1):
            if not plein[y, x] and not vu[y, x]: vu[y, x] = 1; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not vu[ny, nx] and not plein[ny, nx]: vu[ny, nx] = 1; q.append((ny, nx))
    alpha = Image.fromarray(((~vu) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
    return np.dstack([a.astype(np.uint8), np.array(alpha)])

def colonnes(rgba):
    pleines = rgba[:, :, 3].max(0) > 0; runs = []; x = 0
    while x < len(pleines):
        if pleines[x]:
            s = x
            while x < len(pleines) and pleines[x]: x += 1
            if x - s > 12: runs.append((s, x))
        x += 1
    return runs

def reduit(rgba, k):
    """Réduction par moyenne (couleurs prémultipliées), puis alpha net : du pixel art propre."""
    a = rgba.astype(float); al = a[:, :, 3:4] / 255
    pre = Image.fromarray(np.dstack([a[:, :, :3] * al, a[:, :, 3:4]]).astype(np.uint8), 'RGBA')
    h, w = rgba.shape[:2]; p = np.array(pre.resize((max(1, round(w * k)), max(1, round(h * k))), Image.BOX)).astype(float)
    A = p[:, :, 3:4] / 255
    rgb = (np.where(A > 0, p[:, :, :3] / np.maximum(A, 1e-6), 0) * 1.15).clip(0, 255)
    return np.dstack([rgb, (A[:, :, 0] > .45) * 255]).astype(np.uint8)

def masques(c, w, h):
    yy, xx = np.mgrid[0:h, 0:w]
    bras = (yy >= c['bras'][0]) & (yy < c['bras'][1])
    m = {}
    m['brasArriere'] = bras & (xx < c['bg'])
    m['brasAvant'] = bras & (xx >= c['bd'])
    m['tete'] = (yy < c['tete'] + 1) & ~m['brasArriere'] & ~m['brasAvant']
    m['buste'] = (yy >= c['buste']) & (yy < c['hanche'] + 2) & ~m['brasArriere'] & ~m['brasAvant']
    jambes = (yy >= c['hanche'] - 1) & ~m['brasArriere'] & ~m['brasAvant']
    m['jambeG'] = jambes & (xx < c['milieu'] + 1)
    m['jambeD'] = jambes & (xx >= c['milieu'])
    return m

def main():
    os.makedirs(SORTIE, exist_ok=True)
    planche = Image.open(PLANCHE)
    rgba = detoure(planche.crop(BANDE)); runs = colonnes(rgba)
    assert len(runs) == len(PERSOS), runs
    data = {}
    for (nom, c), (x0, x1) in zip(PERSOS.items(), runs):
        spr = rgba[:, x0:x1]; lignes = np.where(spr[:, :, 3].max(1) > 0)[0]; spr = spr[lignes[0]:lignes[-1] + 1]
        h, w = spr.shape[:2]; k = HAUTEUR / h
        pieds = (c['axe'], h)
        piv = {'tete': c['cou'], 'buste': (c['axe'], c['hanche']), 'brasArriere': c['epauleG'], 'brasAvant': c['epauleD'],
               'jambeG': ((c['milieu'] + c['bg']) / 2 + 1, c['hanche']), 'jambeD': ((c['milieu'] + c['bd']) / 2, c['hanche'])}
        morceaux = {}
        for part, m in masques(c, w, h).items():
            img = spr.copy(); img[~m] = 0; petit = reduit(img, k)
            ys, xs = np.where(petit[:, :, 3] > 0)
            if not len(xs): continue
            bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
            Image.fromarray(petit[by0:by1, bx0:bx1], 'RGBA').save(os.path.join(SORTIE, f'{nom}-{part}.png'))
            px, py = piv[part]
            morceaux[part] = dict(x=int(bx0), y=int(by0), w=int(bx1 - bx0), h=int(by1 - by0), px=round(px * k, 2), py=round(py * k, 2))
        # la main du bras avant : bout du bras, dans la direction de repos
        bm = masques(c, w, h)['brasAvant']; ys, xs = np.where(bm & (spr[:, :, 3] > 0))
        main_ = (xs.max(), ys[xs.argmax()]) if c['repos'] == 0 else (int(xs.mean()), ys.max())
        data[nom] = dict(h=HAUTEUR, pieds=[round(pieds[0] * k, 2), round(pieds[1] * k, 2)], repos=c['repos'],
                         main=[round(main_[0] * k, 2), round(main_[1] * k, 2)], morceaux=morceaux)
        print(f'{nom:8s} {w}×{h} → {round(w*k)}×{HAUTEUR}  morceaux : {", ".join(morceaux)}')
    with open(os.path.join(SORTIE, 'rigs.json'), 'w') as f: json.dump(data, f, indent=1, ensure_ascii=False)

if __name__ == '__main__':
    main()
