# Infinity Tours frontend

The frontend is a React and Vite app deployed as a Render static site. Its root `render.yaml` configures the build, `dist` publish directory, React route rewrite, and public social links. Create a Blueprint from the frontend repository to deploy it.

The Blueprint sets `VITE_SITE_URL` from Render. After the backend is deployed, set `VITE_API_BASE_URL` to its public HTTPS origin and rebuild. Both values are compiled into the public bundle. Add verified business contact details as `VITE_` variables; never put secrets there.

Social profile URLs are optional public settings: `VITE_SOCIAL_INSTAGRAM_URL`, `VITE_SOCIAL_FACEBOOK_URL`, `VITE_SOCIAL_TIKTOK_URL`, `VITE_SOCIAL_YOUTUBE_URL`, `VITE_SOCIAL_LINKEDIN_URL`, and `VITE_SOCIAL_X_URL`. Links are shown only when they use HTTPS and the matching platform domain. Use the agency’s direct profile URL for each platform so visitors land on the right account.

For local development, install dependencies with `npm ci` and run `npm run dev`. When `VITE_API_BASE_URL` is unset, Vite proxies `/api` requests to the Flask backend at `http://127.0.0.1:5000`.

The backend must allow the frontend’s exact HTTPS origin in its `FRONTEND_ORIGIN` setting. Deploy the frontend first, then enter its Render URL in the backend service.
