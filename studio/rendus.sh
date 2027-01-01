#!/bin/bash
# Refait toutes les photos avec Blender. BLENDER=chemin si besoin.
cd "$(dirname "$0")"
export STUDIO="$(cygpath -m "$PWD" 2>/dev/null || pwd)" MODELES="$(cygpath -m "$PWD" 2>/dev/null || pwd)/modeles"
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 4.1/blender.exe}"; F="$STUDIO/final"
r() { "$B" -b --factory-startup -P rendu.py -- "$@" </dev/null | grep -a "^##"; }
# dossier largeur hauteur échantillons transparence nombre scène(K de 0 à 1, TOUR de 0 à 360)
s() {
  local a=(); for i in $(seq 0 $(($6 - 1))); do a+=("$(printf %02d $i)=$(node -e "const n=$6,i=$i;console.log(process.argv[1].replace('TOUR',(360*i/n).toFixed(3)).replace('K',(i/(n-1)).toFixed(4)))" "$7")"); done
  r "$F/$1" $2 $3 $4 $5 "${a[@]}"
}
r "$F/img" 2400 1350 200 0 "amp0=ampoule(0)" "amp1=ampoule(1)" "ampz=ampoule(1,'z')" "auto=voiture(.5,1)"
r "$F/img" 2100 1400 160 0 "toit=toit()" "toitm=toit(1)" "loqm=loquet(.5,1)"
r "$F/img" 2400 1600 160 1 "jar=jardin()" "jarm=jardin(1)" "rabm=rabot(25,1)"
r "$F/img" 900 900 160 1 "p-marteau=plat('marteau')" "p-cle=plat('cle')" "p-rabot=plat('rabot')" "p-loquet=plat('loquet',2400)" "p-ampoule=plat('ampoule',2600)" "p-arrosoir=plat('arrosoir')" "p-plante=plat('plante')"
s portable 1600 1200 80 1 48 "portable(K)"
s voiture 1920 900 80 0 40 "voiture(K)"
s rabot 1400 934 80 1 60 "rabot(20+TOUR)"
s loquet 1600 1067 80 0 24 "loquet(K)"
s voitureh 900 1150 80 0 24 "voiture(K,0,1)"
