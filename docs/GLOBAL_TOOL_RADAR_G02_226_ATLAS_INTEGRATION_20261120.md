# Global Tool Radar G02.226 → Atlas Academy: read-only integration checkpoint
Date: 2026-11-20. Target branch: feat/functional-discovery-20261116. Owner merge approval required.

## Verified source
G02.226 ZIP SHA-256: 56a24a6fe1d0772b9619d39fd70edc253a2c1d08189ada0b5dc23b80047c33aa. Manifest/CRC verified locally. G02.226 is an offline Radar-defined Horizon signal boundary, **not** a native Horizon connector. Source file radar_horizon_signal.py. SSOT spreadsheet 1znmD-XLkUU4S2IJOYllRz3E6TJaMDtKLaMZMHROhBNc metadata readable. Server ADC 0/2 BLOCKED. No live index provenance or RBAC attestation.

## Integration scope
Added src/discovery/radar-adapter.mjs and tests/radar-adapter.test.mjs. Converts a Radar-normalized review-only envelope to Academy cards. Denies elevated evidence/score/connect claims, rejects unsafe URLs and duplicates, caps 50 records. Does not fetch data or write SSOT, progress, ROAD 5000, or public index. No UI wiring or deployment. Existing Discover/Evaluate/Connect UI and Academy ROAD 5000 are unchanged.

## Follow-up gate
Before live Academy Project Radar display: verify actual Radar API/export schema, authenticated read-index parity with two authorized server ADC reads, public RBAC filtering, source freshness, and owner design acceptance. Connect Preparation remains BLOCKED. No main merge until CI and owner approval.
