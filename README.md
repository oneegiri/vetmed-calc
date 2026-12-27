# VetFormulary / med-calc

A dependency-free small-animal veterinary study reference. Open **index.html** directly in a modern browser. No installation or server is required.

## Features
- Search 18 generic medication references, 31 clinic product references and 54 clinical disease guides.
- Select an indication and species, then calculate a single dose from a clinician-confirmed mg/kg prescription. Optional mL or theoretical tablet quantity from actual product strength.
- Compare any two medications, with pharmacologic pathways and clinical uses.
- Bookmark reference entries locally in the browser.

## Source and safety
The initial data set was researched on December 26, 2026, using the MSD Veterinary Manual, the ACVIM gastrointestinal-protectant consensus, EMA, and the EU veterinary medicines product database. Sources are linked from each entry. This is a limited educational reference, not a validated clinical prescribing system. Regimens must be clinically reviewed for accuracy and local authorization before any patient use. It deliberately does not choose a prescription, calculate infusions, round tablets or injection volumes for administration, or check interactions or individual contraindications. The data set does not include every species/indication for the represented drugs. Dose calculation is gated by confirmation and the displayed reference range.

## Project structure
- index.html — app shell
- styles.css — responsive layout
- data.js — structured reference entries and primary/source links
- app.js — navigation, filtering, comparison, calculator and saved references

To expand, add entries in data.js with existing schema and independently verify drug dosing, species, route, indication, local label, duration and contraindications. When adding new doses, only use mg/kg **per dose** in the reference fields.

## Portable build
Run `sh build.sh` to regenerate the single-file `VetFormulary.html` version; this file can be copied to another device and opened offline. The editable source remains in the project files.

## Logic tests
On macOS, run:
```sh
/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc tests/mock.js data.js disease-data.js clinic-data.js clinic.js app.js tests/check.js
```
The tests exercise reference integrity, dose arithmetic, unit conversion, invalid-input rejection, search and generated markup. A full browser/layout test is still needed.

## Bulgarian clinic formulary and PWA
The clinic section adds 31 user-supplied brand/product references, with original note summaries, composition, mechanisms, source corrections and separate source-checked regimens. Seven product entries have a gated product calculator. Unverified, inconsistent, controlled-drug and high-risk protocols remain reference-only. `clinic-data.js` contains structured clinic records; `clinic.js` renders them.

The installable app uses `manifest.webmanifest`, `sw.js`, `pwa.js`, and `icons/`. See README-ANDROID.md. It needs a trusted HTTPS host for Android installation. The self-contained HTML remains useful as an offline file but is not itself an installable PWA.

Current test command:
```sh
/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc tests/mock.js data.js disease-data.js clinic-data.js clinic.js app.js tests/check.js
```

## Expanded parasitology and infectious disease guides (v3)

The new catalogs contain 27 parasite guides and 23 infectious-disease guides, plus four general guides. They include selected common conditions and clinically important region-dependent diseases, not a local prevalence ranking. Filter by species, disease category, severity and public-health risk. Each guide includes cause, transmission, clinical signs, investigation, treatment principles, monitoring, prevention, prognosis, references and zoonotic considerations. See disease-data.js for the structured content and ESCCAP, ABCD, WSAVA and MSD sources. All treatment information needs clinical validation and local product-label review.
