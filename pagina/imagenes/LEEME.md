# Imágenes de la página

El costal, los guantes, la cadena, el logo sobre cuero y la pared son imágenes 3D hechas para el estudio. No son fotos. Las playeras sí son las fotos de los productos, recortadas.

- `originales/`: cada imagen en su tamaño grande, sin perder calidad.
- `exporta.py`: las recorta, las pasa a AVIF y WebP, y las deja en `pagina/sitio/public/img`.
- `costal.py`, `guantes.py`, `pared.py`: hacen las imágenes. `comun.py` tiene lo que comparten.
- `todas.sh`: las hace todas otra vez.

## Para cambiar la calidad o el recorte

```
python3 -m pip install pillow numpy
python3 exporta.py            # todas
python3 exporta.py costal     # solo una
```

## Para cambiar una imagen

Hace falta Python 3.13 con Blender adentro. No hay que instalar el programa aparte.

```
python3.13 -m venv v
v/bin/python -m pip install bpy==5.3.1 numpy scipy scikit-image pillow
v/bin/python costal.py prueba.png 300 24 0 frente    # una prueba rápida
PYTHON=v/bin/python bash todas.sh                    # las finales
```

En `costal.py` y `guantes.py` los números van en este orden: ancho en pixeles, calidad y, al final, la vista o el par.

## Reglas

- Los guantes 3D no se usan en la tienda. Ahí solo van fotos del producto.
- Cuando haya fotos del estudio, de los coaches o de una clase, entran en lugar de estas.
