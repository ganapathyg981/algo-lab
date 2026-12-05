#!/bin/sh
# Screenshot one problem page:  ./shot.sh <problem-id> <out.png> [height]
# Shows the step set by the problem's openAt, with the solution open and no sign-in (index.html?shot).
# Pass "" as id for the home page.
DIR="$(cd "$(dirname "$0")" && pwd)"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --hide-scrollbars \
  --window-size=1360,${3:-1150} --screenshot="$2" "file://$DIR/index.html?shot#$1" >/dev/null 2>&1
echo "wrote $2"
