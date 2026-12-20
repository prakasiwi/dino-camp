# Room ownership and membership

The backend derives the caller from verified Auth. List uses owner_id and checks the JSON owner again. Database constraints tie ownerId to owner_id. Creation derives ownership server-side. An owner mismatch denies room commands before deadline settlement. No sharing, transfer or global administrator UI.

An unauthenticated check returns only an empty success object after eligibility and a hashed peer rate bucket. Anonymous signup is deferred to Join. Check the hosting proxy header before deployment. Join repeats validation and binds members[Auth UID] to the server-generated member ID, nickname, dinosaur and progress. Duplicate joins recover the same member, including on revision retry. Identity changes apply to the caller in lobby only. The aggregate revision comparison serializes writes. No separate membership table is needed.

Room IDs, codes and submitted member IDs are not credentials. Leave Camp preserves the guest session and membership. [Welcome Back](15-Q22-CLOSURE.md) uses the verified guest identity after code entry.
