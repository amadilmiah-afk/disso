# CardCert — Blockchain-Verified Graded Card Certificates

A dissertation project demonstrating counterfeit-resistant verification of graded trading cards via Ethereum smart contracts.

## What it does

- **Customers** submit graded cards for certification by uploading evidence photos and card details.
- **Admin (Adil)** reviews evidence through a dashboard and approves applications. On approval, MetaMask signs an `issue()` transaction — no private key ever touches a server.
- **Certificates** are anchored on the Sepolia testnet: card metadata + image hashes committed on-chain as a `bytes32` subject hash.
- **Verification** is public and needs no login: scan the QR code on `/verify` to get PASS/FAIL from the blockchain in seconds.
- **Transfers**: when a card is sold, the owner signs a `transfer()` on-chain to update the certificate's owner to the buyer's wallet.

## Architecture

```
Customer PWA (/apply, /my-cards, /verify)
       │
       ├── Supabase (Auth, Postgres, Storage)
       │     profiles, applications, transfers tables
       │     Row-Level Security — customers see only their own data
       │
       └── Sepolia Testnet (read-only from browser)
             CertificateRegistry.sol
             Admin signs issue() / transfer() via MetaMask
```

No backend server is involved in on-chain operations. The admin's MetaMask wallet signs all transactions directly from the browser.

## Prerequisites

- Node.js >= 18
- MetaMask browser extension (for admin and transfer flows)
- Sepolia test ETH (free from Infura or Alchemy faucets)
- A free [Supabase](https://supabase.com) project (for auth / DB / storage)

## Setup

### 1. Clone and install

```bash
git clone https://github.com/amadilmiah-afk/disso.git
cd disso
npm install             # Hardhat + ethers
cd frontend && npm install
```

### 2. Root `.env` (Hardhat)

```
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=0xYOUR_DEPLOYER_PRIVATE_KEY
```

### 3. Deploy the contract

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

Copy the deployed address from the output.

### 4. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, paste and run `supabase/migrations/0001_init.sql`.
3. In **Authentication -> Providers**, enable Email and Google (optional).
4. In **Storage**, create a private bucket named `evidence`.
5. Grab your **Project URL** and **anon public key** from Settings -> API.
6. After signing up with your own email, run:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```

### 5. Frontend `.env`

Edit `frontend/.env`:

```
VITE_CONTRACT_ADDRESS=0xYOUR_DEPLOYED_CONTRACT_ADDRESS
VITE_INFURA_KEY=YOUR_INFURA_KEY
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
```

### 6. Run the dev server

```bash
cd frontend && npm run dev
```

Open http://localhost:5173

## Running tests

```bash
npx hardhat test
```

Tests cover: issue (happy path + duplicate + bad owner), revoke, verify (match / mismatch / revoked), transfer (happy path + non-owner + revoked cert + zero address + self-transfer + chained transfers + pause behaviour).

## Deploying to production

1. **Build**: `cd frontend && npm run build` — outputs to `dist/`.
2. **Cloudflare Pages** or **Vercel**: connect the GitHub repo, set build command `npm run build`, output dir `frontend/dist`, and add the env vars in the dashboard.
3. **Custom domain**: add your domain in Cloudflare/Vercel and update Supabase Auth's `Site URL` + redirect URLs.
4. **Email notifications**: deploy Supabase Edge Functions and set up database webhooks (see `supabase/functions/`). Get a free API key at resend.com.

## Project structure

```
contracts/
  CertificateRegistry.sol     - Solidity v0.8.24, OpenZeppelin AccessControl + Pausable
test/
  CertificateRegistry.t.js    - Hardhat/Chai test suite
scripts/
  deploy.js                   - Hardhat deploy script
frontend/
  src/
    abi/                      - Hand-written human-readable ABI
    hooks/                    - useAuth, useWallet, useRegistry, useApplications, useStorage
    utils/                    - supabase client, evidence hashing, validators, config
    components/               - ApplicationForm, ImageUploader, ImageGallery, TransferModal, ...
    pages/                    - LandingPage, LoginPage, ApplyPage, MyCardsPage, VerifyPage,
                                AdminPage, AdminQueuePage, AdminReviewPage, AdminHistoryPage, ...
supabase/
  migrations/0001_init.sql    - Postgres schema + RLS policies
  functions/                  - Edge Functions for email notifications
```

## Security notes

See [SECURITY.md](./SECURITY.md) for admin key handling, 2FA guidance, and incident response.

## Licence

MIT
