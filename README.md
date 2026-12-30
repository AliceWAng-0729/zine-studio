# DAILY YANG MARKET · 羊气小票 & 羊羊漂流瓶

A browser-only lucky receipt maker with a shared Sheep Bottle Club backed by Supabase.

## GitHub Pages

https://alicewang-0729.github.io/zine-studio/

## Existing receipt features

- Upload a photo and apply print-inspired filters.
- Edit the lucky title, greeting, products, quantities and prices.
- Preview and export the receipt as PNG.
- Simulated printer feed, pull-to-tear interaction, sound and fireworks.

## Sheep Bottle Club: Supabase setup

The shared drift-bottle feature needs a Supabase project. Until the project URL and publishable/anon key are configured in \`index.html\`, the receipt maker remains usable but the bottle feature will show that the sea is not connected.

1. Create a Supabase project at https://supabase.com/dashboard.
2. In the project, open SQL Editor and run all of \`supabase/sheep-bottles.sql\`.
3. In Authentication → Providers / Sign In options, enable Anonymous Sign-Ins.
4. In Project Settings → API, copy the Project URL and the publishable key (or legacy anon key). Never use the service_role or secret key in browser code.
5. In \`index.html\`, find \`YOUR_SUPABASE_PROJECT_URL\` and \`YOUR_SUPABASE_ANON_KEY\`, and replace those placeholders with the Project URL and publishable/anon key.
6. Commit the change. The browser signs in anonymously; each sender chooses a nickname. Messages are text-only, limited to 280 characters, and a 30-second per-user send cooldown is enforced by the database function.

## Privacy and safety

- Receipt photos are processed in the browser and are not uploaded to Supabase.
- Drift bottles contain only a nickname and text message.
- Public messages are retrievable by other anonymous users.
- The database exposes only two RPC functions to the browser: pick one random public message not authored by the current user, and send a validated message.
- Do not put a Supabase service-role/secret key in this static website.
- Before sharing widely, add a moderation/reporting workflow and consider stronger anti-spam controls (CAPTCHA, quotas, abuse review).

## Deployment

GitHub Pages serves the root \`index.html\`. No Vercel project or build process is required.
