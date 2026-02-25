# ConvertoBot AI | Real Estate Sales Brain

AI-powered WhatsApp lead qualification and automated follow-up system specifically designed for Real Estate Agents.

## 🚀 Getting Started

1. **Connect Unipile**: Go to the Settings page in the Admin Dashboard to link your WhatsApp account.
2. **Configure Webhook**: Set your Unipile Callback URL to `https://your-domain.com/api/webhook/unipile`.
3. **AI Flow**: Use the AI Assisted Flow Builder to generate your property qualification sequence.

## 📦 Deploying to GitHub

To push this project to your repository at `https://github.com/nyaabaaugustine-hue/coms`, run the following commands in your local terminal:

```bash
# Initialize git
git init

# Add the remote repository
git remote add origin https://github.com/nyaabaaugustine-hue/coms

# Add all files (the .gitignore will protect your secrets)
git add .

# Commit your changes
git commit -m "Initial commit: Real Estate WhatsApp Sales Brain"

# Push to the main branch
git branch -M main
git push -u origin main
```

## 🛠 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **AI Brain**: Google Gemini 2.5 Flash (via Genkit)
- **Messaging API**: Unipile (WhatsApp Integration)
- **Database**: Local SQLite (Simulated via JSON for MVP)
- **Styling**: Tailwind CSS + ShadCN UI
