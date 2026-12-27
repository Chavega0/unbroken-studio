#!/usr/bin/env bash
# Enciende un iPhone simulado en un servidor de GitHub, abre la app y lee lo que dice la pantalla.
set -eo pipefail
mkdir -p salida
APP=$(find /tmp/iphone/Build/Products -name 'App.app' -maxdepth 3 | head -1)
ID=$(xcrun simctl list devices available -j | python3 -c 'import json, sys; d = json.load(sys.stdin)["devices"]; print([x["udid"] for k in sorted(d) if "iOS" in k for x in d[k] if x["name"].startswith("iPhone")][-1])')
xcrun simctl boot "$ID" && xcrun simctl bootstatus "$ID" -b > /dev/null
xcrun simctl status_bar "$ID" override --time 9:41 --batteryState charged --batteryLevel 100 || true
xcrun simctl install "$ID" "$APP"
xcrun simctl launch "$ID" com.unbrokenstudio.app
cat > /tmp/lee.swift <<'FIN'
import AppKit
import Vision
let imagen = NSImage(contentsOfFile: CommandLine.arguments[1])!.cgImage(forProposedRect: nil, context: nil, hints: nil)!
let pide = VNRecognizeTextRequest(); pide.recognitionLanguages = ["es-MX", "es-ES"]; pide.recognitionLevel = .accurate
try VNImageRequestHandler(cgImage: imagen).perform([pide])
print((pide.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined(separator: " | "))
FIN
xcrun --sdk macosx swiftc -O /tmp/lee.swift -o /tmp/lee
for i in $(seq 1 20); do
  sleep 4; xcrun simctl io "$ID" screenshot salida/iphone-01-inicio.png > /dev/null 2>&1; DICE=$(/tmp/lee salida/iphone-01-inicio.png)
  case "$DICE" in *'Crear mi cuenta'*) LISTA=si; break ;; esac
done
xcrun simctl terminate "$ID" com.unbrokenstudio.app; sleep 3; xcrun simctl io "$ID" screenshot salida/iphone-02-icono.png > /dev/null 2>&1
echo "::notice title=iPhone::$(xcrun simctl list devices | grep "$ID" | xargs). $(xcodebuild -version | head -1). En pantalla: $DICE"
[ -n "$LISTA" ] || { echo 'error: la app no llegó a su primera pantalla'; exit 1; }
