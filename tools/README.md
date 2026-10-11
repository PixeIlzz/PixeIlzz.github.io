# tools

Utilidades de desarrollo. No forman parte del sitio: nada en `index.html`
enlaza aqui.

## qr-render.ps1

Genera `qr.png` en la raiz del repo a partir de `qr-matrix-H.txt` y
`Logo.png`. Las rutas son relativas al script, asi que funciona desde
cualquier carpeta y en cualquier maquina con el repo clonado:

    powershell -ExecutionPolicy Bypass -File tools\qr-render.ps1
    powershell -ExecutionPolicy Bypass -File tools\qr-render.ps1 -Salida C:\ruta\prueba.png

Sin argumentos regenera exactamente el `qr.png` publicado (identico byte a
byte). Los parametros de diseno estan al principio del script:

- `$bordeMods` (0.6): grosor del borde marino, en modulos. Va a ras del canto.
- `$mudaMods` (2.0): ambar entre el borde y el codigo. La norma pide 4; con
  menos de 2 el marco oscuro se funde con los localizadores de las esquinas
  y los moviles dejan de encontrar el codigo. Si algun movil no lo lee,
  subir a 4.
- Fuera del borde redondeado la imagen es transparente (alfa 0).

Render: modulos marino #17253C sobre ambar #FFC107, esquinas redondeadas
(radio 0.22 modulos en datos, 0.85 en localizadores; radios mayores en los
localizadores pierden los modulos de las esquinas). Logo de 7 modulos en el
centro: tapa el 7.4% del codigo, y el peor bloque Reed-Solomon queda con 5
codewords danados de 8 corregibles.

## qr-check.js

Verificador del PNG. Lee los pixeles del `qr.png` (compuesto sobre blanco),
compara cada modulo fuera del logo con la matriz y cuenta los codewords
danados por bloque Reed-Solomon. Necesita `qr-generator.html` cargado en la
misma pagina y una `<img id="a">` con el PNG; despues, en la consola:

    __CHECK2("https://pixeilzz.github.io", 2.6)   // 2.6 = borde + zona muda

Comprueba que los datos son recuperables. No comprueba que una camara
encuentre el codigo: eso solo lo dice escanearlo con un movil.

## qr-generator.html

Codificador QR autocontenido, sin dependencias. Abrelo en un navegador y usa
la consola:

    QR.makeQR("https://pixeilzz.github.io", "H")   // niveles: M, Q, H
    QR.verify(q, "https://pixeilzz.github.io")     // 7 comprobaciones
    QR.rowsOf(q)                                   // matriz + checksums

`verify` comprueba sindromes Reed-Solomon, relectura de la matriz,
round-trip del payload, format info y patrones localizadores.

## qr-matrix-H.txt

Matriz ya verificada de `https://pixeilzz.github.io` en nivel H (33x33,
version 4, 527 modulos oscuros). Es la fuente de `qr.png` y `qr-simple.png`.
Si cambia la URL hay que regenerarla con `qr-generator.html`.
