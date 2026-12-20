# New API key compatibility

Q.1 removes the application's legacy VITE_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY configuration path. The latter is still checked defensively for accidental exposure. No supported legacy deployment was identified. Provision modern values before switching environments. Old instructions in phase-i and Q.0 are historical.

| Request | Key placement | User identity |
|---|---|---|
| Browser anonymous signup, password and refresh | publishable in apikey | credentials or refresh token in Auth request body |
| Browser POST /api/camp | no project key header | user access token as Bearer |
| Server /auth/v1/user | publishable in apikey | user's Bearer token, project keys rejected as sessions |
| Server REST and camp_limit | secret in apikey, no Authorization header | server validates actor before command dispatch |
| Realtime | public key as websocket apikey parameter | stored session access token in join and refresh messages |

See [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys), [authorization headers](https://supabase.com/docs/guides/functions/auth-headers) and [Realtime protocol](https://supabase.com/docs/guides/realtime/protocol). API keys identify application components. Current user authority is determined separately. Network requests to privileged upstream endpoints reject redirects. Never log request headers, session storage or returned Auth bodies. Tests capture synthetic headers only. Connection errors cannot trigger memory fallback.
