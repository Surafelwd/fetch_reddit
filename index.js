import fetch from 'node-fetch';
import { Telegraf } from 'telegraf';

// --- Environment variables ---
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const SUBREDDIT = process.env.SUBREDDIT || 'PCB';
const POST_LIMIT = process.env.POST_LIMIT || 5;

const bot = new Telegraf(TELEGRAM_BOT_TOKEN);

async function fetchRedditPosts() {
  try {
    const res = await fetch(`https://www.reddit.com/r/${SUBREDDIT}/new.json?limit=${POST_LIMIT}`);
    const data = await res.json();
    return data.data.children.map(post => post.data);
  } catch (err) {
    console.error('Reddit fetch error:', err);
    return [];
  }
}

async function sendPostsToTelegram() {
  const posts = await fetchRedditPosts();
  for (const post of posts) {
    const message = `📢 *${post.title}*\n👤 u/${post.author}\n🔗 https://reddit.com${post.permalink}`;
    try {
      await bot.telegram.sendMessage(TELEGRAM_CHAT_ID, message, { parse_mode: 'MarkdownV2' });
    } catch (err) {
      console.error('Telegram send error:', err.description || err);
    }
  }
}

// Run once
sendPostsToTelegram().then(() => {
  console.log('Done sending posts.');
  process.exit(0); // Important: exit so Railway cron finishes
});
