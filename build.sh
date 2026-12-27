#!/bin/sh
# Produce a self-contained offline copy from the editable sources.
set -eu
cd "$(dirname "$0")"
awk '
/<link rel="stylesheet" href="styles.css">/ {print "<style>"; while ((getline line < "styles.css") > 0) print line; close("styles.css"); print "</style>"; next}
/<link rel="(manifest|icon|apple-touch-icon)"/ {next}
/<script src="(data|disease-data|clinic-data|clinic|app|pwa)\.js" defer><\/script>/ {next}
/<\/body>/ {print "<script>"; split("data.js disease-data.js clinic-data.js clinic.js app.js", files, " "); for (i=1;i<=5;i++) {while ((getline line < files[i]) > 0) print line; close(files[i])} print "</script>"}
{print}
' index.html > VetFormulary.html
