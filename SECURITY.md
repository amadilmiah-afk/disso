# Security Notes

## Admin wallet

- The deployer private key in `.env` is **only used for Hardhat scripts** (deploy, test). It should never be in the browser.
- The admin (Adil) signs `issue()` and `revoke()` transactions via **MetaMask** in the browser. The private key never leaves the wallet.
- For mainnet deployment, use a **hardware wallet** (Ledger/Trezor) for the admin address. MetaMask supports Ledger natively.

## Two-factor authentication

- Enable **TOTP MFA** on your Supabase account: Authentication -> MFA.
- Enable **2FA** on your GitHub account.
- Set MetaMask on a device with full-disk encryption and a screen lock.

## Environment variables

- `.env` and `frontend/.env` are in `.gitignore` — they must never be committed.
- Keep Supabase service role keys out of the frontend. Only the anon key belongs there.
- The `VITE_` prefix makes variables available in the browser bundle. Do not prefix secrets.

## Row-Level Security

- All Supabase tables have RLS enabled. Review the policies in `supabase/migrations/0001_init.sql` before going live.
- The `is_admin()` function uses `security definer` to prevent privilege escalation via table aliasing.
- Only an admin can call `update public.profiles set role = 'admin'` — the RLS update policy enforces that users cannot change their own role.

## Smart contract

- `CertificateRegistry` uses OpenZeppelin's `AccessControl` — the `ISSUER_ROLE` is required to issue or revoke.
- `Pausable` allows the admin to freeze all operations in an emergency.
- `transfer()` can only be called by the current `owner` of the certificate — not the issuer.
- Run `npx hardhat test` before every mainnet deploy. Consider adding a Slither static analysis step to CI.

## Incident response

| Scenario | Action |
|---|---|
| Deployer key compromised | Deploy a new contract, revoke the old deployer's admin role, update `VITE_CONTRACT_ADDRESS` |
| Admin MetaMask compromised | Call `pause()` from a secondary admin address; rotate MetaMask wallet; add new address as ISSUER_ROLE |
| Supabase data breach | Rotate anon and service role keys in Supabase dashboard; rotate `VITE_SUPABASE_ANON_KEY` in Vercel/Cloudflare |
| Evidence bucket exposed | Review Storage policies; rotate service role key; notify affected customers |
