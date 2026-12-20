# Same-browser recovery

dc:<base>:guest and dc:<base>:master hold access, refresh and expiry. The :room suffix remembers the code. camp-journal:<room>:<member> retains entries and local proofs. Ballot keys and preferences are untouched. See [storage inventory](../../audit/pre-migration/04-LOCAL-STORAGE-AUDIT.md).

Reload reuses the stored session. Refresh starts within one minute of expiry with a shared promise and Web Locks where available. Corrupt credentials are treated as unavailable. Reads never sign up a replacement user. Auth 429, server and transport failures do not wipe journals. Reconnect reloads the authorized aggregate. Room progress is server authoritative. A valid anonymous session and device proof are needed for private edits. Lost browser data can permanently prevent recovery. Tabs on one origin share credentials. Use independent browser contexts to represent different people.

[Q.2.2 recovery](15-Q22-CLOSURE.md) separates navigation from authentication. Leave Camp clears only the :room pointer. A returning member confirms Continue Adventure before the backend refreshes presence and returns the latest room state.
