# Wallert

**Turn a wallet into a silent alarm.**

Wallert monitors outgoing transactions from a dedicated crypto wallet. If a transfer is made under duress, an alert is instantly sent to your trusted contacts — via email and Telegram — with your emergency instructions.

> Wallert does not prevent attacks or theft. Its purpose is to break the silence as fast as possible.

---

## How it works

1. **Security wallet** — Set aside a credible amount on a dedicated wallet, placed under surveillance.
2. **Trusted circle** — Define your emergency contacts, alert channels (email, Telegram), and instructions.
3. **Silent signal** — Under duress, transfer the funds from this wallet. The alert is triggered instantly.

Alerts are automatically resent every 5 minutes until a recipient confirms they've taken action.

---
 
## Threat model
 
Wallert is designed for one specific scenario: a holder of cryptocurrency facing physical coercion to transfer funds. It addresses the gap between the moment the threat occurs and the moment outside help becomes aware of it.
 
It detects an outgoing transaction from a monitored wallet within seconds of broadcast, alerts a pre-defined trusted circle through email and Telegram, repeats the alert until acknowledged, and carries instructions written in advance by the user.
 
It does not prevent the attack. It does not block or reverse the transaction. It does not guarantee that help will arrive in time. It is a safety net layered on top of other security practices, not a substitute for them.

---

## Maintainer
 
Wallert is built and maintained by Rémi D'Alise, former Head of Product at Ledger. He runs an independent crypto security advisory practice at [remidalise.com](https://remidalise.com).

---

## Public instance (wallert.app)

The public instance is free but has beta limits:

| | Limit |
|---|---|
| Monitored wallets | 1 |
| Supported network | Ethereum mainnet |
| Email channels | Primary + 1 secondary |
| Telegram groups | 1 |
| Reminders (real alert) | 12 (~1 hour) |
| Reminders (test alert) | 3 |

For unlimited usage, self-host your own instance.

---

## Self-hosting

### Prerequisites

- Node.js 18+
- PostgreSQL
- An [Alchemy](https://www.alchemy.com/) account (blockchain monitoring)
- A [Resend](https://resend.com/) account (email delivery)
- A Telegram bot (via [@BotFather](https://t.me/BotFather))

### Installation

```bash
git clone https://github.com/rmdls2b/wallert.git
cd wallert
npm install
```

### Configuration

```bash
cp .env.example .env
```

Required variables:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `ALCHEMY_API_KEY` | Alchemy API key |
| `ALCHEMY_WEBHOOK_ID` | Alchemy webhook ID |
| `ALCHEMY_SIGNING_KEY` | Alchemy webhook signing key (HMAC verification) |
| `RESEND_API_KEY` | Resend API key |
| `ALERT_FROM_EMAIL` | Sender address for alerts |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token |
| `TELEGRAM_WEBHOOK_SECRET` | Secret for Telegram webhook verification |
| `DASHBOARD_PASSWORD` | Admin dashboard password |
| `DASHBOARD_PATH` | Secret key required to open the admin dashboard (`/dashboard?key=...`). Without it, the dashboard always returns 404 (`openssl rand -hex 16`) |
| `JWT_SECRET` | Secret key for JWT tokens (`openssl rand -hex 32`) |
| `CRON_SECRET` | Secret key for cron endpoint (`openssl rand -hex 16`) |
| `APP_URL` | Your instance URL (e.g. `https://your-domain.com`) |

### Database

```bash
npx prisma generate
npx prisma db push
```

### Run locally

```bash
npm run build
npm start
```

### Deploy with Podman/Docker

```bash
podman build -t wallert .
podman run -d --name wallert --network host --env-file .env --restart=always wallert
```

`--restart=always` restarts the container if it stops. To also start it after a server reboot, enable `podman-restart.service` (`systemctl enable podman-restart.service`). Changes to `.env` require recreating the container (`podman rm -f wallert`, then `podman run` again); `podman restart` does not reload it.

### Alchemy webhook

Set up an Alchemy **Address Activity** webhook pointing to:

```
https://your-domain.com/api/webhook/alchemy
```

Copy the webhook signing key from the Alchemy dashboard and set it as `ALCHEMY_SIGNING_KEY`.

Alerts are only raised for native ETH and for tokens from a list of trusted contracts, to ignore fake token transfers (address poisoning). See [docs/alert-filtering.md](docs/alert-filtering.md).

### Telegram webhook

```bash
curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://your-domain.com/api/telegram/webhook&secret_token=<SECRET>"
```

### Recurring alerts cron

```bash
crontab -e
```

```
* * * * * source /path/to/.env && curl -s "http://localhost:3000/api/resend-alerts?key=${CRON_SECRET}" > /dev/null 2>&1
```

The actual resend interval (default: 5 minutes) is controlled by `RESEND_INTERVAL_MS` in the code.

### Admin dashboard

The admin dashboard should not be reachable from the internet. With Nginx, block it in the server block, before `location /`:

```nginx
location ~ ^/(dashboard|api/dashboard-data|api/auth)(/|$) {
    return 404;
}
```

Then open it through an SSH tunnel from your own computer:

```bash
ssh -L 3000:localhost:3000 user@your-server
```

and browse to `http://localhost:3000/dashboard?key=<DASHBOARD_PATH>`.

### Removing beta limits

When self-hosting, remove limits by editing:

- `app/api/addresses/route.js` — wallet count check
- `app/api/channels/route.js` — channel count checks
- `app/api/resend-alerts/route.js` — `MAX_RESEND_REAL` and `MAX_RESEND_TEST`

---

## Privacy

For maximum security, we recommend:

- **Anonymous email** for account creation
- **Isolated wallet** with no link to your main holdings
- **Anonymous Telegram group** with pseudonyms

Even in case of a data breach, there is no direct link between Wallert, your identity, and your funds.

---
 
## Stack
 
- Next.js 14
- PostgreSQL + Prisma
- Alchemy (blockchain monitoring)
- Resend (email delivery)
- Telegram Bot API
- Podman / Docker

---

## Security
 
The codebase implements standard authentication, rate limiting and webhook verification practices. The full source is available for audit.

Found a vulnerability? Please do not open a public issue. Report it privately to [contact@wallert.app](mailto:contact@wallert.app) or through GitHub's private vulnerability reporting (Security tab > Report a vulnerability).

---

## Contributing

Wallert is in beta. Feedback, ideas, and contributions are welcome.
- Open an issue or email [contact@wallert.app](mailto:contact@wallert.app)

---

## License

[MIT](LICENSE)
