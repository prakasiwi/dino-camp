# Camp Master operations

Run from the project root in a trusted interactive Terminal after migration and verification. Keep .env.local and CLI project link local. Use Node 20.19 or a compatible newer version. No user secrets in shell arguments, logs or environment variables.

```sh
npm run seed:camp-master
npm run camp-master:list
npm run camp-master:reset-password
npm run camp-master:disable
npm run camp-master:enable
```

Run only the intended command. Check the displayed host and account. Verify control of the email outside the application before typing CREATE. Both password prompts suppress echo and history. Use 14 or more characters with mixed case, a digit and symbol, maximum 72 bytes. Ctrl+C before confirmation cancels. A failed or interrupted operation requires checking status before retrying.

The seeder pages through Auth users, rejects ordinary accounts, leaves existing passwords unchanged, and creates confirmed identities through Auth Admin. It verifies the new user and reads back the role. An Admin success and failed role write can leave an ordinary account. Compare the returned ID with Auth and the protected role row. If missing, require administrator reconciliation of identity and original provisioning evidence before granting any role. Do not elevate by email alone or delete accounts to retry.

Reset temporarily disables active authorization, updates the password through Auth Admin, then restores prior active status. If interrupted, inspect the account and repeat the reset while disabled before explicitly enabling. Status transitions rotate the database session cutoff. Previously issued sessions, including refreshed tokens from those sessions, cannot regain Camp Master authority. This is application invalidation, not a claim that all Supabase tokens are globally revoked. Accounts and rooms are preserved. List displays personal account details locally. Never publish the output.
