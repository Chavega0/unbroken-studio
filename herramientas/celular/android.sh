#!/usr/bin/env bash
# Enciende un Android simulado en un servidor de GitHub y recorre la app con android.mjs.
# «android.sh 36» usa Android 36, con un navegador interno viejo. «android.sh nuevo» usa el más nuevo que haya.
set -eo pipefail
mkdir -p salida && cp app/android/app/build/outputs/apk/release/app-release.apk salida/unbroken-ejemplo.apk
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules > /dev/null
sudo udevadm control --reload-rules && sudo udevadm trigger --name-match=kvm
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
# Sin esto, el celular se crea en una carpeta y se busca en otra.
export ANDROID_AVD_HOME="$HOME/.android/avd" && mkdir -p "$ANDROID_AVD_HOME"
CEL="system-images;android-36;google_apis;x86_64"
if [ "$1" = nuevo ]; then
  HAY=$(sdkmanager --list 2> /dev/null | grep -oE 'system-images;android-[0-9.]+;google_apis[a-z0-9_]*;x86_64' | sort -u || true)
  V=$(echo "$HAY" | cut -d';' -f2 | sort -V | tail -1); CEL=$(echo "$HAY" | grep "^system-images;$V;" | awk '{ print length, $0 }' | sort -n | head -1 | cut -d' ' -f2)
fi
export CEL; echo "Celular simulado: $CEL"
(yes 2> /dev/null || true) | sdkmanager --install emulator platform-tools "$CEL" > /dev/null
echo no | avdmanager create avd -n celular -k "$CEL" -d pixel_7 --force > /dev/null
emulator -avd celular -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -camera-back emulated > /tmp/emulador.txt 2>&1 &
EMU=$!
for i in $(seq 1 210); do
  kill -0 $EMU 2> /dev/null || { echo 'error: el celular simulado se apagó'; tail -20 /tmp/emulador.txt; exit 1; }
  [ "$(adb shell getprop sys.boot_completed 2> /dev/null | tr -d '\r')" = 1 ] && break
  [ "$i" = 210 ] && { echo 'error: el celular simulado no terminó de encender'; tail -20 /tmp/emulador.txt; exit 1; }
  sleep 2
done
adb shell settings put global window_animation_scale 0 && adb shell settings put global transition_animation_scale 0 && adb shell settings put global animator_duration_scale 0
node herramientas/celular/android.mjs
adb emu kill || true
