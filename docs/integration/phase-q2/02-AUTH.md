# Authentication

Use the [Q.1 environment](../phase-q1/03-ENVIRONMENT.md). The browser uses the publishable key for Auth and a user bearer token for commands. Only backend REST and local administration use the secret in apikey. Rehearsal requires explicit local mode and loopback. Production failures cannot create a memory store.

At /facilitator the themed form calls password Auth and requires an authorized list result before persisting a new session. Authorization is repeated per command. The backend verifies the token at /auth/v1/user. Only is_anonymous true enters the participant path. Others require confirmed email plus a true camp_is_master result under their own JWT. Ordinary accounts, stale sessions and disabled accounts are denied. Metadata cannot enroll staff. The active role is checked at request admission. In-flight operations are not revoked retroactively.

## Dashboard prerequisites

Confirm Email provider and password sign-in, Anonymous Sign-Ins, application URL and Auth rate limits in the approved project. Keep provider rate limiting on for password, anonymous signup and token endpoints. Verify 429 handling with synthetic traffic only. Never disable signup globally without testing guest creation. The app has no public staff signup and even a publicly registered email has no rights. No additional Auth hook was installed. If general email self-signup must also be prohibited, review the Before User Created hook separately, including its anonymous and Admin API behavior. Do not disable unrelated providers.

References — [Anonymous sign-ins](https://supabase.com/docs/guides/auth/auth-anonymous), [sessions](https://supabase.com/docs/guides/auth/sessions), [Admin createUser](https://supabase.com/docs/reference/javascript/auth-admin-createuser), [Before User Created](https://supabase.com/docs/guides/auth/hooks/before-user-created-hook). Hosted configuration is pending inspection.
