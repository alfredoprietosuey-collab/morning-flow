# Morning Flow

A simple 12-exercise mobile workout web app.

- 60 seconds per exercise
- 5-second preview break between exercises
- 12:55 total workout time
- Looping demo video for each exercise
- Pause / previous / next controls
- Countdown beeps
- Screen Wake Lock where supported
- Installable PWA / offline cache

## Run locally

Because browsers restrict some app features when opening files directly, serve the folder over HTTP:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Publish with GitHub Pages

1. Create a new GitHub repository (for example `morning-flow`).
2. Upload everything in this folder to the repository root.
3. In the repository, go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then save.
6. GitHub will show the public Pages URL after deployment.

## Change timings

Edit these values near the top of `app.js`:

```js
const EXERCISE_SECONDS = 60;
const BREAK_SECONDS = 5;
```
