# Q.3 functional and multiplayer acceptance

The Product Owner approved Q.3 and authorized Q.4. This record supersedes earlier pending gate labels. The prior local result of 179/179 in 25 files was independently reproduced before Q.4 changes. See [original test distinctions](09-VERIFICATION.md).

The owner reported 59/59 live security scenarios and 8/8 catalog checks, preservation of existing rooms, scoped synthetic cleanup and a passing build. One host plus seven participants ran 163 commands with two expected refusals and zero unexpected errors. Service p50 was 448.57 ms, p95 was 1142.88 ms and command to first authorized tick was 1373 ms. Deadline spread was zero milliseconds. The main JS chunk fell from the reported 537.94 kB to 288.99 kB without the oversized chunk warning. The latter excludes the shared preload.

The owner manually verified separate browser identities, multiple tabs for one identity, online status after one exit, offline status after the final exit, Welcome Back, answer and progress recovery, network interruption, timer and reopen. MP-24 and MP-28 have owner-provided hosted delivery and preservation evidence. The overall run does not provide a separate live log for every MP scenario. It does not measure actual rendered timer drift, refresh mid-animation, audio playback or a hosted process restart.

Q.4 additionally repeated both local profiles and MP-23 with serialized synthetic state in a new Node process using the real command handler and an isolated store. The original process's callbacks are unavailable to the child. A real hosted cold restart has not been observed. No Q.4 hosted test is inferred from this approval.
