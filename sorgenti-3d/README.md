# Sorgenti del rendering 3D

- `engine.js`: riconosce i bordi dei pezzi, li triangola, li cuce e simula la caduta del tessuto.
- `main.js`: vista 3D (three.js). `fabrics.js`: tessuti. `bodydata.js`: manichino, dalla mesh di base MakeHuman (CC0).
- `gesso.py`, `gesso_modelli.py`, `esporta_linee.py`: disegni a gesso del menu (strumenti di lavoro, con percorsi da adattare).

Per ricostruire `sew3d.js`: `npm install && npm run build`. Poi cambia il nome della cache in `sw.js`.
