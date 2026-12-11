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
| Turn **My visibility** off | Hides boost row; dropdowns show **No one** (disabled); last selections restore when turned back on |
| Toggle **Enable NearSense** | Subtitle switches between “Discoverable devices are visible/not visible”; turning it off also turns visibility off |
| **Restricted** toggle (below Settings window) | Forces restricted Settings: Enable subtitle becomes “Discoverable devices are not visible. NearSense is restricted by your IT admin.”; Enable toggle dimmed; My visibility and Supported devices sections hidden |

Initial Settings state: both toggles on, HP & Poly **All HP & Poly devices**, Quick Share **My Android devices**.

### NearSense

| Action | Result |
| --- | --- |
| Turn **My visibility** on | Status: visible to supported devices; reveals “Visible to everyone” boost |
| Turn **My visibility** off | Status: not visible to anyone; cancels any active countdown |
| **Visible to everyone** | Starts a 10:00 countdown; status/chip update to Everyone |
| **Cancel** | Ends countdown and restores supported-devices status |
| Countdown expires | Returns to supported-devices status; visibility stays on |
| Click NearSense / status chip | Opens the visibility menu |
| Click outside menu / Escape | Closes the menu |

Tab state (including an active countdown) is preserved when switching views.
