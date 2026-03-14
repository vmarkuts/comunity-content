# Signal Room Prototype

Static prototype for a Firebase-backed community request system.

## Run locally

```bash
python3 -m http.server 4173
```

Open [http://localhost:4173](http://localhost:4173) and use the in-app demo session switcher to move between guest, member, and admin states.

## Tests

```bash
npm test
```

The automated tests cover duplicate detection, ranking behavior, vote constraints, merge handling, and admin analytics calculations.

## Files
- `index.html` app shell
- `src/` app modules
- `assets/` static visual assets

