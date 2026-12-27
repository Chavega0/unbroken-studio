#!/usr/bin/env bash
# Corre algo en una carpeta. Si falla, deja el final de lo que dijo como aviso de GitHub, para leerlo sin abrir el registro completo.
cd "$1" || exit 1
bash -eo pipefail -c "$2" 2>&1 | tee /tmp/dicho.txt
c=${PIPESTATUS[0]}
[ "$c" = 0 ] || printf '::error title=Se atoró::%s\n' "$( { grep -E 'error:|FAILED|What went wrong|Exception' /tmp/dicho.txt | head -25; echo ...; tail -45 /tmp/dicho.txt; } | cut -c1-400 | python3 -c 'import sys; print(sys.stdin.read().replace("%", "%25").replace("\r", "").replace("\n", "%0A"), end="")')"
exit "$c"
