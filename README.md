# ConvertoBot AI | Real Estate Sales Brain

AI-powered WhatsApp lead qualification system specifically designed for Real Estate Agents.

## 🚀 Simple 3-Step Setup

1. **Connect Unipile**: 
   - Sign up at [unipile.com](https://unipile.com).
   - Go to **Accounts** and scan the WhatsApp QR code.
   - Copy your **API Key** (from Settings > API Keys) and **Account ID** (starts with `w_`).
   - Paste them into the **Settings** page of this app.

2. **Set Webhook**: 
   - In Unipile, go to **Webhooks**.
   - Create a new webhook.
   - Set the **Callback URL** to `https://your-domain.com/api/webhook/unipile`.
   - Enable the **message.created** event.

3. **Test with a DIFFERENT number**:
   - Send a WhatsApp message to your connected number **from a different phone**.
   - Your bot will respond automatically!

## 📦 Push to GitHub

To save your code to your repository:

```bash
git init
git remote add origin https://github.com/nyaabaaugustine-hue/coms
git add .
git commit -m "Initial commit: Real Estate AI Bot"
git branch -M main
git push -u origin main
```

## 🛠 Tech Stack
- **AI Brain**: Google Gemini 2.5 Flash
- **Messaging**: Unipile API
- **Database**: Local JSON (Easy to edit)
- **UI**: Next.js 15 + Tailwind + ShadCN
