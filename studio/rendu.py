# rendu.py -- dossier largeur hauteur échantillons alpha(0/1) "nom=scene(args)" …
import sys, os, time; sys.path.insert(0, os.environ['STUDIO'])
import lib, scenes
a = sys.argv[sys.argv.index('--') + 1:]; d, w, h, s, al = a[0], int(a[1]), int(a[2]), int(a[3]), a[4] == '1'
for x in a[5:]:
    n, f = x.split('=', 1); t = time.time(); lib.neuf(w, h, s, al); eval('scenes.' + f); lib.rendre(f'{d}/{n}.png'); print('##', n, round(time.time() - t, 1), 's', flush=True)
