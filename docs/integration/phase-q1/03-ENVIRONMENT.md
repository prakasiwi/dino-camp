# Configuration

The owner-supplied .env.local is unchanged. Its target matches https://zuzwmzqtsneakxbesipr.supabase.co. Both new key formats validated locally, optional rehearsal password empty. The application intentionally allows this hosted project only. A different approved project would need an explicit allowlist and tests.

| Variable | Use |
|---|---|
| VITE_SUPABASE_URL | Public build and API runtime, approved HTTPS origin |
| VITE_SUPABASE_PUBLISHABLE_KEY | Public build and API Auth requests, sb_publishable_ format |
| SUPABASE_SECRET_KEY | Server runtime and build validation only. Never prefix VITE_. Restrict environment access |
| CAMP_REHEARSAL_PASSWORD | Local loopback only. Omit on Vercel. Optional synthetic password of at least 12 characters |

Run npm run dev for connected development. npm run rehearsal explicitly ignores env files and uses loopback in-memory storage. If the three Supabase variables are exported in the shell, launch in a clean child environment.

```sh
env -u VITE_SUPABASE_URL -u VITE_SUPABASE_PUBLISHABLE_KEY -u SUPABASE_SECRET_KEY npm run rehearsal
```

A generated one-session rehearsal password appears locally when none is supplied. Do not share it. No automatic rehearsal on a connection failure.

For Q.6 set the first three variables in the appropriate protected Vercel environment. Never pass production secrets to untrusted PR builds. Vite npm run build checks configuration, outputs dist and fails closed on missing keys, invalid formats or wrong origin. Runtime validates independently. Project contains api/camp.ts for Node and vercel.json rewrites /facilitator to index.html. Other resource and API paths are not captured. .vercelignore excludes env files, local artifacts and SQL tooling. Keep deployment root at dino-camp. The API uses network requests and no durable local filesystem. Warm-process ending timers are best effort. Preserve read-time deadline settlement and test cold starts later. No Vercel deployment or domain changes.
