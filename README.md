# NearSense Settings — Interactive Prototype

High-fidelity front-end prototype of the NearSense Settings experience. Demonstrates the asymmetric relationship between **Discover nearby devices** and **My visibility**, plus Supported devices dropdowns.

No backend, device discovery, or connectivity — all interactions use local UI state.

## Run locally

```bash
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080).

Any static server works (`npx serve`, VS Code Live Server, etc.). Relative asset paths are used so the prototype works under a subdirectory.

## Publish to GitHub Pages

1. Push this repository to GitHub (already set up if you followed the create flow).
2. In the repo: **Settings → Pages**.
3. Under **Build and deployment**, set Source to **Deploy from a branch**.
4. Choose branch `main` and folder **`/ (root)`**.
5. Save. After a few minutes the prototype is available at:

```text
https://<user>.github.io/<repo>/
```

### Subdirectory hosting

All paths are relative (`./styles.css`, `./assets/...`), so the prototype also works if hosted under a repo subdirectory.

## Interaction notes

| Action | Result |
| --- | --- |
| Turn **My visibility** on | Turns on Discover if needed; reveals Increase visibility; enables dropdowns at 100% opacity |
| Turn **My visibility** off | Hides Increase visibility; dropdowns at 40% / disabled; Discover unchanged; selections preserved |
| Toggle **Discover** alone | Only that toggle changes |
| Dropdowns | Open when visibility is on; click outside or Escape to close |

Initial state: both toggles on, HP & Poly set to **Everyone**, Quick Share set to **My Android devices**.
