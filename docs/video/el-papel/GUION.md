# «El papel»: guion visual

Corto para la portada. Una hoja es recibo, avión y orden de trabajo. Contexto y reglas: sección «Video» de `docs/FLIGHTDEV_COMMERCE_ROADMAP.md`.

**Estilo.** Maqueta de papel y cartulina mate fotografiada en estudio. Un color por mundo, el mismo de cada marca en la página. Todo es papel: la impresora, las montañas, el taller. Así se ve hecho a propósito y no como un local real inventado.

**La hoja.** Blanca por delante, azul por detrás. Al plegarse aparece el azul del avión de FlightDev. Siempre en blanco: el texto lo pone la página.

**Encuadre.** 16:9, sujeto a la derecha y la mitad izquierda limpia para el titular.

## Cuadros

| # | Mundo | Qué se ve | Uso |
|---|---|---|---|
| 1 | Vendra, verde lima | La impresora con el borde de la hoja asomando | Inicio e imagen fija de la portada |
| 3 | Paso a FlightDev | La hoja a medio plegar, flotando sobre el lima | Entre dos partes |
| 4 | FlightDev, cielo claro | El avión sobre una cordillera de papel con un volcán nevado | Entre dos partes |
| 5 | Paso a Nexo | El avión entra planeando al taller | Entre dos partes |
| 6 | Nexo, azul noche y naranja | La hoja desdoblada sobre una tabla, junto al carro | Final |

Ver el corto: [guion-visual.html](guion-visual.html). Los textos de los cuadros están en [cuadros.json](cuadros.json); los que empiezan por `v` son los verticales. Los originales de 2720 px están en `C:\Users\luise\flow-mcp-out\ElPapel`.

El video se repite con un corte del cuadro 6 al 1. Se probó un cuadro de cierre y se descartó: parecían dos hojas.

## El corto

Másteres en `C:\Users\luise\flow-mcp-out\ElPapel-final`: `v2-maestro.mp4` (2560 × 1440) y `v2-vertical-maestro.mp4` (1440 × 2560).

Cada formato son cuatro clips de Omni 1.2 Flash, que nacen en 720p. `escalador.py` los lleva al doble en la tarjeta gráfica: es una red pequeña entrenada con los originales de 2720 px de estos mismos mundos, así que devuelve cartulina y no cuero, como hacía la ampliación de Flow. `montar.sh` los une. En horizontal, `encuadre.py` corre además la imagen para que el papel nunca pase debajo del titular. Los textos están en [tomas.json](tomas.json) y los clips en `C:\Users\luise\flow-mcp-out\ElPapel-toma` (los ampliados, en la carpeta `1440`).

En la portada, `cuadros-web.cjs` saca los cuadros del máster: 1920 px mientras la hoja se mueve y 2560 px donde la escena se lee quieta. El celular usa el video vertical de 1080 px entre escenas y una imagen de 1440 × 2560 en cada una.

**Color.** Los clips de Flow vienen en BT.601. Si el video final no lleva escrita su matriz (BT.709), el navegador adivina y sale verdoso.

| Parte | De | A | Horizontal | Vertical |
|---|---|---|---|---|
| A. El recibo se pliega | 1 | 3 | `A-v2` | `VA-v2` |
| B. Se vuelve avión | 3 | 4 | `B-v1` | `VB-v1` |
| C. Llega al taller | 4 | 5 | `C-v1` | `VC-v1` |
| D. Se abre como orden | 5 | 6 | `D-v3` | `VD-v1` |

```sh
E=C:/Users/luise/flow-mcp-out; F=$E/ElPapel-final; T=$E/ElPapel-toma/1440
python escalador.py entrenar $F/escalador.pt 8          # una sola vez; los pesos quedan guardados
python escalador.py ampliar $F/escalador.pt $E/ElPapel-toma/A-v2.mp4 $T/A-v2.mp4     # y así cada clip
sh montar.sh $T/A-v2.mp4 $T/B-v1.mp4 $T/C-v1.mp4 $T/D-v3.mp4 $F/v2
FINC=5.4 INID=1.1 sh montar.sh $T/VA-v2.mp4 $T/VB-v1.mp4 $T/VC-v1.mp4 $T/VD-v1.mp4 $F/v2-vertical vertical
cd ../../.. && node docs/video/el-papel/cuadros-web.cjs $F/v2-maestro.mp4 $F/v2-vertical-maestro.mp4 public/papel/v2
```

### Lo aprendido

- El primer y el último cuadro de un clip deben tener el mismo fondo. Si cambia el tono, se ve una línea que cruza la imagen. Pasó en los dos formatos.
- El modelo respeta más el cuadro final que el inicial. La parte D ignoró dos veces el avión de inicio: se generó al revés (de la orden al avión) y se invirtió. `D-v1` y `D-v2` son los descartes.
- En lo que tapa la tabla, decir qué hay detrás. En `D-invertida-v1` la cajonera se paseaba por el taller; en `D-v3` está fijada en el montaje. En vertical se pidió fija y salió bien.
- Nada de color que asome detrás de la hoja: terminó como una etiqueta pegada a la impresora.
- Partir del papel ya cortado genera una segunda hoja. Por eso no hay cuadro 2.
- Revisar siempre con el titular encima: sin él no se notaba que la hoja lo tapaba.
- `B-v2` se descartó: el avión arrancaba corrido y se transparentaba al girar. `tomas.json` guarda ese texto; el de `B-v1` partía del cuadro 3 con fondo de lima a cielo.

## Se rechaza un cuadro si

- Aparece una letra, un número, un logo o un código de color.
- La hoja no está en blanco, o cambia de grosor o de color entre cuadros.
- El avión no se parece al del logo.
- No queda espacio limpio para el titular.
- Parece una foto de archivo o un local real.
