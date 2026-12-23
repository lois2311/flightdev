# Películas, fotos y pantallas de las páginas de producto

| Pieza | Fuente | Sale en |
|---|---|---|
| Película de apertura | `vendra.py`, `nexo.py` (Blender 5.2, materiales en `papel3d.py`) | `public/papel/<producto>-v1` |
| Fotos con pantalla real | Google Flow con la pantalla en magenta o verde plano, y `foto.py` | `src/content/media/<producto>` |
| Caja interactiva | capturas de Vendra en sus cuatro estados | `public/vendra/caja-v1` |
| Recortes | capturas de Vendra y Nexo | `src/content/media/<producto>` |

`python publicar.py <carpeta de trabajo> [film|caja|botones|recortes|fotos|cerca][:filtro]` convierte todo a WebP. Por ejemplo, `fotos:nexo/oficina` rehace una sola foto.

La carpeta de trabajo tiene `film/final/<producto>-<ancho|alto>`, `caps/<producto>` y `flow/<producto>/<foto>.jpeg`. No va en el repositorio.

Para las fotos: pedir la pantalla "perfectly plain, evenly lit solid magenta (#FF00FF)", casi de frente, sin caras visibles, marcas ni textos. `foto.py` encuentra las esquinas y respeta los dedos que la tapan.
