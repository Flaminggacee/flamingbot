import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Client, Collection, GatewayIntentBits, Partials } from 'discord.js';
import mongoose from 'mongoose';

// File path setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Discord client setup
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

client.commands = new Collection();
client.slashCommands = new Collection();
client.prefix = process.env.PREFIX || ',';

// --- Command Loader ---
const commandsDir = path.join(__dirname, 'commands');
if (fs.existsSync(commandsDir)) {
  const categories = fs.readdirSync(commandsDir);
  for (const cat of categories) {
    const catPath = path.join(commandsDir, cat);
    if (!fs.lstatSync(catPath).isDirectory()) continue;
    const files = fs.readdirSync(catPath).filter(f => f.endsWith('.js'));
    for (const file of files) {
      const full = path.join(catPath, file);
      const imported = await import('file://' + full);
      const exported = imported.default || imported;
      if (!exported || !exported.name) continue;
      if (exported.type === 'slash') client.slashCommands.set(exported.name, exported);
      else client.commands.set(exported.name, exported);
    }
  }
}

// --- Event Loader ---
const eventsPath = path.join(__dirname, 'events');
if (fs.existsSync(eventsPath)) {
  const evfiles = fs.readdirSync(eventsPath).filter(f => f.endsWith('.js'));
  for (const file of evfiles) {
    const ev = await import('file://' + path.join(eventsPath, file));
    const fn = ev.default;
    const name = file.split('.').shift();
    if (typeof fn === 'function') client.on(name, (...args) => fn(client, ...args));
  }
}

// --- MongoDB Connection ---
if (process.env.MONGO_URI) {
  const uri = process.env.MONGO_URI.trim(); // remove any accidental spaces
  if (!uri.startsWith('mongodb')) {
    console.error('❌ Invalid MONGO_URI scheme! It must start with "mongodb://" or "mongodb+srv://".');
  } else {
    mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true })
      .then(() => console.log('✅ MongoDB connected'))
      .catch(err => console.error('❌ MongoDB connection error:', err));
  }
} else {
  console.log('⚠️ No MONGO_URI provided - running without persistent DB');
}

// --- Bot Ready ---
client.once('ready', () => {
  console.log(`🤖 Logged in as ${client.user.tag}`);
});

// --- Login ---
client.login(process.env.TOKEN).catch(err => console.error('❌ Login failed:', err));
