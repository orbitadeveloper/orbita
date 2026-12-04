# Orbita: come è organizzato il codice

- `index.html` è l'app pubblicata su GitHub Pages. **Non si modifica a mano**: viene costruita da `src/`.
- `src/index.template.html`: struttura della pagina.
- `src/css/`: stili (`10-base`, `20-temi`, `30-app`).
- `src/js/`: codice diviso per funzione (agende, gomma, smistamento, dashboard, scheda attività, salvataggio su Drive, cestino, temi…). I file vengono uniti in ordine di nome.
- `build.py`: ricostruisce `index.html`. `python3 build.py --check` verifica che sia aggiornato.
- `tests/run.py`: test automatici (Playwright): sezioni e temi, salvataggio su un Drive simulato, cestino, trascinamenti con mouse e dito.

Flusso: modifica in `src/` → `python3 build.py` → `python3 tests/run.py` → commit.
