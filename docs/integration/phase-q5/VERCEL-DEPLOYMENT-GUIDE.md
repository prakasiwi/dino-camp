# Deployment gates

## Account and source

Hobby only was requested. [Vercel terms](https://vercel.com/legal/terms) restrict Hobby to personal or non-commercial use. Establish eligibility for this internal team event with Vercel before publishing. Do not assume unpaid participation qualifies a paid work project. If ineligible, stop. Do not upgrade, expose the repository, or use a different owner to evade restrictions. [Private Git rules](https://vercel.com/docs/deployments/git) require an eligible personal repository and the Hobby owner as author. Verify the linked Git identity and team slug. No purchase authorized.

Run these read-only checks from authenticated macOS Terminal.

```sh
cd /Users/doters/Documents/project/dino-camp
nvm use 22
gh repo view prakasiwi/dino-camp --json visibility,defaultBranchRef
gh api repos/prakasiwi/dino-camp --jq '[.private,.owner.type,.default_branch]'
git remote get-url origin
git ls-remote origin refs/heads/main
git status -sb
git diff --cached --stat
export DO_NOT_TRACK=1 SUPABASE_TELEMETRY_DISABLED=1
supabase migration list --remote=zuzwmzqtsneakxbesipr
bash tools/q-catalog.sh
```

Require PRIVATE, User and main. Stop on remote divergence. Compare 202612140001, 202612140002, 20261216000100 and 20261216000200 with supabase/migrations. Do not push SQL. In Supabase select dino-camp (zuzwmzqtsneakxbesipr), check health, Data API, Auth providers and limits, private master status via npm run camp-master:list, Realtime publication and usage headroom. Review catalog script permissions first. Complete the outstanding Q.4.1 checks with npm run test:security:live and npm run test:journal:live in the authenticated terminal. Inspect and confirm the synthetic scope and transactional prompts separately. Never approve a reset or unrelated cleanup.

## Release checkpoint

The owner selected main directly for Production. Verify that this is the intended repository and the remote has not diverged. Inspect the staged list and stop on any unrelated file or credential.

```sh
test "$(git branch --show-current)" = main || exit 1
git add -u
git add -- docs/integration server/config.ts src/config/supabase.ts src/features/ReportPreview.tsx src/features/report.css src/features/reportDocument.ts src/review/ReportReview.tsx src/review/report-samples.json src/services/sync.ts supabase/migrations/20261216000*.sql supabase/tests tests/unit tools
git diff --cached --name-status
git diff --cached --check
git diff --cached
node tools/q1-check.mjs --link
git commit -m "release: prepare Dino Camp for Vercel deployment"
git rev-parse HEAD
```

Push with `git push origin main` and compare `git rev-parse HEAD` with `git ls-remote origin refs/heads/main`. No Preview branch. Never force a divergent push.

## Project and environment

The owner verified prakasiwi on the Hobby team prakasiwis-projects. Dino Camp was absent from the supplied list. Recheck before importing. Once eligibility is established, use Dashboard → prakasiwis-projects → Add New → Project → Import Git Repository → prakasiwi/dino-camp (private). Select main, project name dino-camp, root ./, Vite, npm ci, npm run build and dist. Use [Node 22.x](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) where selectable and confirm the build runtime. Set the three required variables before Deploy. Confirm [sin1](https://vercel.com/docs/regions) in Function details. Never relink the existing QA projects.

Settings → Environment Variables → Add each key separately for Production only. Copy only the verified local values. Mark the server secret Sensitive. Avoid untrusted Preview code or fork branches with these credentials. Redeploy after changes.

| Variable | Use | Scope | Access |
|---|---|---|---|
| VITE_SUPABASE_URL | Required project URL https://zuzwmzqtsneakxbesipr.supabase.co | Connected dev and Production build and runtime | Public |
| VITE_SUPABASE_PUBLISHABLE_KEY | Required Auth and client API key | Same | Public |
| SUPABASE_SECRET_KEY | Required build config validation and privileged Function requests | Same, never bundled in client | Server only |
| CAMP_REHEARSAL_PASSWORD | Optional isolated npm run rehearsal | Local only | Local server |

Review access protection before Deploy. The first import builds Production. Match the deployed SHA against main, check logs privately and run the acceptance checks on the assigned URL. Never distribute an unverified deployment or create a real room before acceptance.

## Custom domain

Before and after the change run these commands and compare results privately. If DNS is delegated, confirm the zone operator using the domain account. Do not edit any existing service.

```sh
dig +short NS prakasiwi.com
dig +short SOA prakasiwi.com
for host in prakasiwi.com qa-lab.prakasiwi.com dino-camp.prakasiwi.com; do
  for type in A AAAA CNAME; do dig +short "$host" "$type"; done
done
dig +short MX prakasiwi.com
curl -sS -o /dev/null -w '%{http_code}\n' https://qa-lab.prakasiwi.com/login
```

After the initial Production checks and approval to associate the hostname, open Dino Camp → Settings → Domains → Add Domain → dino-camp.prakasiwi.com → Production. Check for existing assignments, wildcard routing and record conflicts first. Stop on any conflict. Copy the exact [project-specific target](https://vercel.com/docs/domains/working-with-domains/add-a-domain) and present it for DNS approval. The value and authoritative provider are currently unknown.

After separate DNS approval add one CNAME at the current provider, host dino-camp, value exactly as displayed, TTL 300 seconds if supported or provider default. Never change apex, QA Lab, nameservers, MX, SPF, DKIM, DMARC or other records. If ownership verification asks for another name or record, stop for approval. Require Valid Configuration and certificate issuance. Confirm the alias maps to the intended production ID. Verify with dig and curl without disabling TLS verification.

Supabase → Authentication → URL Configuration on the Dino Camp project only. After approval set Site URL to https://dino-camp.prakasiwi.com when live. Password, anonymous signup and refresh use direct API calls and need no browser callback. Retain only necessary exact localhost and approved Preview callbacks. No wildcard. Browser storage is origin-specific. Start real participants on the custom domain because Preview guest sessions cannot follow them there.
