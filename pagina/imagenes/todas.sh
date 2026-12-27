#!/bin/bash
# Vuelve a hacer todas las imágenes 3D, una tras otra, y las pasa a la página. Tarda: unos veinte minutos en una computadora sin tarjeta de video.
#   PYTHON=/ruta/a/python bash todas.sh
set -e
cd "$(dirname "$0")"
P=${PYTHON:-python3}
O=originales
$P pared.py $O/pared.png 1500 40
$P costal.py $O/costal.png 900 110 0 frente
$P costal.py $O/costal-golpe.png 900 110 1 frente
$P costal.py $O/logo-cuero.png 1500 80 0 logo
$P costal.py $O/cadena.png 1200 80 0 cadena
for par in par dos kids; do $P guantes.py $O/guantes-$par.png 1000 80 .09 $par; done
$P exporta.py
