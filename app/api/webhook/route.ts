import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

export const dynamic = 'force-dynamic';

const BOT_TOKEN = process.env.JESUSGEN_BOT_TOKEN!;
const GROUP_ID = process.env.JESUSGEN_GROUP_ID!; // -1001598540235
const ADMIN_IDS: number[] = process.env.ADMIN_TELEGRAM_IDS
  ? process.env.ADMIN_TELEGRAM_IDS.split(',').map(Number).filter(n => !isNaN(n))
  : [];

async function send(chat_id: number | string, text: string, extra: object = {}) {
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id, text, parse_mode: 'Markdown', ...extra }),
  });
}

async function sendDoc(chat_id: number | string, document: string, caption: string, extra: object = {}) {
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendDocument`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id, document, caption, parse_mode: 'Markdown', ...extra }),
  });
}

export async function POST(req: NextRequest) {
  try {
    const secret = req.headers.get('x-telegram-bot-api-secret-token');
    if (!secret || secret !== process.env.WEBHOOK_SECRET_TOKEN) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }

    const body = await req.json();
    const message = body?.message || body?.channel_post;
    if (!message) return NextResponse.json({ ok: true });

    const chat_id: number = message.chat.id;
    const user_id: number | undefined = message.from?.id;
    const text: string = (message.text || '').trim();
    const first_name: string = message.from?.first_name || 'Friend';
    const isAdmin = user_id !== undefined && ADMIN_IDS.includes(user_id);

    // ── PDF SERMON NOTES UPLOAD (admin only) ──────────────
    // Caption format: "Series Title | Sermon Title"
    if (message.document && message.document.mime_type === 'application/pdf') {
      if (!isAdmin) {
        await send(chat_id, `⛔ Only the pastor can upload sermon notes.`);
        return NextResponse.json({ ok: true });
      }
      const doc = message.document;
      const caption = (message.caption || '').trim();
      const parts = caption.split('|').map((s: string) => s.trim());
      const series = parts[0] || 'Sermon Notes';
      const title = parts[1] || doc.file_name || 'This Week\'s Message';

      await sendDoc(
        GROUP_ID,
        doc.file_id,
        `📖 *${series}*\n*${title}*\n\nTap to open and study. 🙏`,
        {
          reply_markup: {
            inline_keyboard: [[
              { text: '📥 Download Notes', callback_data: 'notes' },
            ]],
          },
        }
      );
      await send(chat_id, `✅ *${title}* posted to Jesus Generation Chat.`);
      return NextResponse.json({ ok: true });
    }

    // ── /announce — admin posts to the group ──────────────
    if (text.startsWith('/announce')) {
      if (!isAdmin) {
        await send(chat_id, `⛔ You don't have permission.`);
        return NextResponse.json({ ok: true });
      }
      const announcement = text.replace(/^\/announce\s*/, '').trim();
      if (!announcement) {
        await send(chat_id, `📣 Usage: /announce <message>\n\nExample:\n/announce Service this Sunday at 11AM — don't miss it! 🔥`);
        return NextResponse.json({ ok: true });
      }
      await send(GROUP_ID, announcement);
      await send(chat_id, `✅ Posted to Jesus Generation Chat.`);
      return NextResponse.json({ ok: true });
    }

    // ── /prayer — member submits prayer request ────────────
    if (text.startsWith('/prayer')) {
      const request = text.replace(/^\/prayer\s*/, '').trim();
      if (!request) {
        await send(chat_id, `🙏 *Submit a Prayer Request*\n\nType your request after the command:\n/prayer <your request>`);
        return NextResponse.json({ ok: true });
      }
      // Forward to admin
      for (const adminId of ADMIN_IDS) {
        await send(adminId, `🙏 *Prayer Request*\nFrom: ${first_name} (${user_id})\n\n${request}`);
      }
      await send(chat_id, `🙏 Your prayer request has been received. The pastor will be praying for you, ${first_name}.`);
      return NextResponse.json({ ok: true });
    }

    // ── /start ─────────────────────────────────────────────
    if (text === '/start') {
      await send(chat_id, `👋 Welcome to *Jesus Generation*, ${first_name}!\n\nHere's what I can do:\n\n📖 /bible <question> — Study Bible (ask anything)\n🙏 /prayer <request> — Submit a prayer request\n✝️ /verse — Get a word for today\n\nGlad you're here. 🔥`);
      return NextResponse.json({ ok: true });
    }

    // ── /verse — daily encouragement ──────────────────────
    if (text === '/verse') {
      const verses = [
        `*Jeremiah 29:11* — "For I know the plans I have for you," declares the Lord, "plans to prosper you and not to harm you, plans to give you hope and a future."`,
        `*Philippians 4:13* — I can do all this through him who gives me strength.`,
        `*Romans 8:28* — And we know that in all things God works for the good of those who love him, who have been called according to his purpose.`,
        `*Isaiah 40:31* — But those who hope in the Lord will renew their strength. They will soar on wings like eagles.`,
        `*Proverbs 3:5-6* — Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.`,
      ];
      const verse = verses[Math.floor(Math.random() * verses.length)];
      await send(chat_id, `📖 *Word for Today*\n\n${verse}`);
      return NextResponse.json({ ok: true });
    }

    // ── /bible — study bible for everyone ─────────────────
    if (text.startsWith('/bible')) {
      const question = text.replace(/^\/bible\s*/, '').trim();
      if (!question) {
        await send(chat_id, `📖 *Study Bible*\n\nSend a verse, topic, or question:\n/bible What does the Bible say about forgiveness?`);
        return NextResponse.json({ ok: true });
      }
      await send(chat_id, `📖 Looking that up...`);
      try {
        const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
        const res = await anthropic.messages.create({
          model: 'claude-opus-4-5',
          max_tokens: 1024,
          system: `You are a helpful, knowledgeable Bible study guide for Jesus Generation Church. Speak clearly and accessibly — like a pastor who loves people. 

RULES:
1. Give a short, grounded answer (1-2 paragraphs max) with 1-2 key scriptures.
2. Always cite Book, Chapter, and Verse.
3. Include 1-2 cross-reference verses and briefly explain the connection.
4. End with one question to invite deeper reflection.
5. Use the CSB (Christian Standard Bible) translation.
6. End every response with: "📖 Don't just take my word for it — read the full chapter yourself."`,
          messages: [{ role: 'user', content: question }],
        });
        const reply = res.content[0].type === 'text' ? res.content[0].text : 'Unable to retrieve answer.';
        await send(chat_id, reply, { parse_mode: null });
      } catch (err) {
        console.error('Bible error:', err);
        await send(chat_id, `⚠️ Couldn't retrieve that right now. Try again.`);
      }
      return NextResponse.json({ ok: true });
    }

    // ── Default: admin free-form message ──────────────────
    if (isAdmin && text && !text.startsWith('/')) {
      if (text.length > 4000) {
        await send(chat_id, `⚠️ Message too long to post. Keep it under 4000 characters.`);
        return NextResponse.json({ ok: true });
      }
      await send(GROUP_ID, text);
      await send(chat_id, `✅ Posted to Jesus Generation Chat.`);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Webhook error:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, bot: 'jesusgenbot', status: 'active' });
}
