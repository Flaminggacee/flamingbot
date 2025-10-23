Flaming Bot (Fixed)
===================

This is the fixed, ready-to-run version of the Flaming Discord bot (JavaScript, ESM). It supports both prefix (`,`) and slash (`/`) commands, uses MongoDB for persistence, and is Render-ready.

Quick start:
1. Rename `.env.example` to `.env` and fill in TOKEN, CLIENT_ID, MONGO_URI, etc.
2. Install dependencies:
   npm install
3. Register slash commands (optional, recommended during testing):
   npm run register-commands
4. Start bot:
   npm start
