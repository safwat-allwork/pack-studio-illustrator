#!/bin/bash
cd "$(dirname "$0")"
DEST="$HOME/Library/Application Support/Adobe/CEP/extensions/FV-PackStudio"
mkdir -p "$(dirname "$DEST")"
rm -rf "$DEST"
cp -R ../extension "$DEST"
find "$DEST" -type f \( -name "*.js.txt" -o -name "*.jsx.txt" \) | while read f; do mv "$f" "${f%.txt}"; done
for v in 5 6 7 8 9 10 11 12 13; do defaults write com.adobe.CSXS.$v PlayerDebugMode 1; done
echo "Done. Restart Illustrator, then: Window > Extensions > FV Pack Studio"
