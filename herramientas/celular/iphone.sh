#!/usr/bin/env bash
# Abre la app en un iPhone simulado, en un servidor de GitHub, y lee lo que dice cada pantalla.
# «iphone.sh enciende» solo prende el iPhone, para que esté listo cuando la app termine de armarse.
set -eo pipefail
APP=com.unbrokenstudio.app
if [ "$1" = enciende ]; then
  xcrun simctl list devices available -j | python3 -c 'import json, sys; d = json.load(sys.stdin)["devices"]; print([x["udid"] for k in sorted(d) if "iOS" in k for x in d[k] if x["name"].startswith("iPhone")][-1])' > /tmp/iphone-id
  defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool false
  xcrun simctl boot "$(cat /tmp/iphone-id)"; exit 0
fi
mkdir -p salida; ID=$(cat /tmp/iphone-id)
perl -e 'alarm shift; exec @ARGV' 1200 xcrun simctl bootstatus "$ID" -b > /dev/null || { echo 'error: el iPhone simulado no terminó de encender'; exit 1; }
xcrun simctl status_bar "$ID" override --time 9:41 --batteryState charged --batteryLevel 100 || true
cat > /tmp/lee.swift <<'FIN'
import AppKit
import Vision
let imagen = NSImage(contentsOfFile: CommandLine.arguments[1])!.cgImage(forProposedRect: nil, context: nil, hints: nil)!
let pide = VNRecognizeTextRequest(); pide.recognitionLanguages = ["es-MX", "es-ES"]; pide.recognitionLevel = .accurate
try VNImageRequestHandler(cgImage: imagen).perform([pide])
print((pide.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined(separator: " | "))
FIN
xcrun --sdk macosx swiftc -O /tmp/lee.swift -o /tmp/lee
foto() { xcrun simctl io "$ID" screenshot "$1" > /dev/null 2>&1; DICE=$(/tmp/lee "$1"); }
abre() { xcrun simctl terminate "$ID" $APP > /dev/null 2>&1 || true; xcrun simctl launch "$ID" $APP > /dev/null; }
# espera TEXTO ARCHIVO: toma fotos hasta que ese texto esté en la pantalla. Un * en el texto vale por cualquier cosa.
espera() { for _ in $(seq 1 30); do foto "salida/$2"; case "$DICE" in *$1*) VIO="$VIO, $1"; return 0 ;; esac; sleep 1; done; echo "error: no apareció «$1». En pantalla: $DICE"; exit 1; }

xcrun simctl install "$ID" "$(find /tmp/iphone/Build/Products -name 'App.app' -maxdepth 3 | head -1)"
abre; espera 'Crear mi cuenta' iphone-01-bienvenida.png

# Solo en esta copia de prueba: la página de inicio trae unas líneas que tocan los botones por su cuenta.
WEB="$(xcrun simctl get_app_container "$ID" $APP app)/public/index.html"; cp "$WEB" /tmp/original.html
toca() { python3 - "$WEB" "$1" <<'FIN'
import sys
t = open('/tmp/original.html', encoding='utf-8').read(); open(sys.argv[1], 'w', encoding='utf-8').write(t.replace('</head>', '<script>' + sys.argv[2] + '</script></head>', 1))
FIN
}
toca "const b = (t, q = 'button') => [...document.querySelectorAll(q)].find((x) => x.textContent.includes(t)); const s = setInterval(() => { if (document.querySelector('input')) { clearInterval(s); setTimeout(() => document.querySelector('input[type=email]').focus(), 1500); setTimeout(() => document.querySelector('main').scrollTo(0, 99999), 12000) } else b('Ya tengo cuenta')?.click() }, 700)"
abre; espera 'Tu correo' iphone-02-correo.png; sleep 5; foto salida/iphone-03-teclado.png; TECLADO=$DICE
# Con el teclado abierto, el botón del formulario tiene que quedar arriba de él.
espera 'Mandarme*123' iphone-04-boton.png
toca "location.hash = '#ejemplo'; let i = 0; setInterval(() => { const x = [...document.querySelectorAll('.menu button')]; if (x.length && performance.now() > 14000 + i * 9000) x[++i % 5].click() }, 300)"
abre; espera 'Hola, Sof' iphone-05-inicio.png; espera 'Aparta tus clases' iphone-06-clases.png; espera 'Tus HITs' iphone-07-hits.png; espera 'Tu carta' iphone-08-carta.png; espera 'Tu plan' iphone-09-pagos.png
xcrun simctl terminate "$ID" $APP
for _ in $(seq 1 12); do sleep 2; foto salida/iphone-10-icono.png; case "$DICE" in *'Tu plan'*) ;; *) break ;; esac; done
echo "::notice title=iPhone::$(xcrun simctl list devices | grep "$ID" | sed 's/ (.*//' | xargs). $(xcodebuild -version | head -1). Vio: ${VIO#, }. Con el teclado abierto: $TECLADO"
