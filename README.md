# NearSense Prototype

High-fidelity front-end prototype with two experiences:

- **Settings** — NearSense Settings page (visibility toggles + Supported devices dropdowns)
- **NearSense** — floating visibility menu with temporary 10-minute boost countdown

No backend, device discovery, or connectivity — all interactions use local UI state.

## Run locally

```bash
python3 -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080). Settings is the default tab.

## Publish to GitHub Pages

1. Push to GitHub.
2. **Settings → Pages** → Deploy from branch `main` / `/ (root)`.
3. Share: `https://<user>.github.io/<repo>/`

## Interaction notes

### Settings

| Action | Result |
| --- | --- |
| Turn **My visibility** on | Turns on Discover if needed; reveals Increase visibility; enables dropdowns |
| Turn **My visibility** off | Hides Increase visibility; dropdowns show **Visible to no one** (disabled); selections restored when turned back on |
| Toggle **Discover** alone | Only that toggle changes |

Initial Settings state: both toggles on, HP & Poly **Everyone**, Quick Share **My Android devices**.

### NearSense

| Action | Result |
| --- | --- |
| Turn **My visibility** on | Reveals temporary visibility section |
| Turn **My visibility** off | Hides section; cancels any active countdown |
| **Increase my visibility** | Starts a 10:00 countdown (timestamp-based) |
| **Decrease my visibility** | Cancels countdown and restores inactive section |
| Countdown expires | Returns to inactive section; visibility stays on |
| **Open NearSense Settings** | Switches to the Settings tab |

Tab state (including an active countdown) is preserved when switching views.
