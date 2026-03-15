# Donation Payment App

A clean, production-ready donation system integrated with **Paystack** payment gateway.

## Features

- One-page donation form with quick-select amount buttons
- Paystack payment popup / redirect flow
- Server-side payment verification
- Webhook support for reliable payment confirmation
- Recent donors feed (auto-refreshes every 30s)
- Mobile-responsive design

## Tech Stack

| Layer    | Technology               |
|----------|--------------------------|
| Backend  | Node.js + Express        |
| Payment  | Paystack                 |
| Frontend | Vanilla HTML / CSS / JS  |

## Quick Start

### 1. Clone & install
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Edit `.env` and fill in your Paystack keys:
```
PAYSTACK_SECRET_KEY=sk_test_xxxxx
PAYSTACK_PUBLIC_KEY=pk_test_xxxxx
BASE_URL=http://localhost:3000
```

Get your keys from the [Paystack Dashboard](https://dashboard.paystack.com/#/settings/developers).

### 3. Run
```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

Open **http://localhost:3000** in your browser.

## API Endpoints

| Method | Endpoint                    | Description                                 |
|--------|-----------------------------|---------------------------------------------|
| POST   | `/api/donate/initialize`    | Start a Paystack transaction                |
| GET    | `/api/donate/verify`        | Verify payment after redirect               |
| POST   | `/api/webhook/paystack`     | Paystack server-to-server webhook           |
| GET    | `/api/donations`            | List recent completed donations (public)    |

### POST `/api/donate/initialize`
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "amount": 1000,
  "message": "Keep up the good work!"
}
```
Returns `{ authorization_url, reference }` — redirect the user to `authorization_url`.

## Webhook Setup

1. Go to **Paystack Dashboard → Settings → API Keys & Webhooks**
2. Set webhook URL to: `https://yourdomain.com/api/webhook/paystack`
3. Paystack will send `charge.success` events for confirmed payments.

## Production Notes

- Replace the in-memory `donations` array with a real database (PostgreSQL, MongoDB, etc.)
- Always keep `PAYSTACK_SECRET_KEY` server-side — never expose it to the browser
- Use HTTPS in production
- Set `BASE_URL` to your actual domain for correct callback redirects
