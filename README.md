# Axon Learning - Slack Assistant (Ready-to-deploy)

This project is a ready-to-deploy Slack bot that connects Slack events and slash commands to OpenAI (GPT-5) to act as an IGCSE tutor assistant.

## What’s included
- `index.js` : Express server handling Slack Events API and Slash Commands.
- `utils/graderPrompt.js` : Helper to build grading prompts.
- `.env.example` : Example environment variables.
- `Procfile` : For simple deployment (Render/Heroku).

## Quick start (non-developer friendly)
1. Install Node.js (includes npm)
   - macOS (Homebrew):
     ```bash
     /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
     brew install node
     ```
   - Or download from https://nodejs.org (LTS)

2. Unzip the project and open Terminal in the folder.
3. Copy `.env.example` to `.env` and fill in your keys:
   - `SLACK_BOT_TOKEN` (from Slack App → OAuth & Permissions)
   - `SLACK_SIGNING_SECRET` (from Slack App → Basic Information)
   - `OPENAI_API_KEY` (from OpenAI dashboard)
4. Install dependencies:
   ```bash
   npm install
   ```
5. Run locally:
   ```bash
   node index.js
   ```
   Or for development (auto restart):
   ```bash
   npm run dev
   ```
6. Expose locally with ngrok:
   ```bash
   ngrok http 3000
   ```
   Copy the `https://...` URL and set Slack Event Subscriptions → Request URL to:
   `https://YOUR_NGROK_URL/slack/events`
   And add Slash Command Request URL to:
   `https://YOUR_NGROK_URL/slack/commands`

7. Add bot to channels and test:
   - Mention bot in channel: `@Axon Assistant explain photosynthesis`
   - Use slash commands:
     - `/explain` - get an explanation
     - `/quiz` - generate a short quiz
     - `/check` - grade a short answer

## Deploying
You can deploy to Render, Heroku, or any Node host. Make sure to set the environment variables in the hosting dashboard.

## Notes & Safety
- The bot is configured to guide students (explanations and graded feedback), not to provide direct exam answers where inappropriate.
- Review the `index.js` prompts and adapt for board-specific behavior (Edexcel, Cambridge, AQA).

If you'd like, I can:
- Walk you through filling values step-by-step
- Deploy this to Render for you by generating deployment instructions
- Generate a GitHub repo-ready ZIP (which you already have here)
