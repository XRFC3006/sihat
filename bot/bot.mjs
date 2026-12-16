// Sihat Telegram bot (@sihat_appbot): welcome message and a button that opens the Mini App.
// Runs on GitHub Actions with long polling; the token comes from the TELEGRAM_BOT_TOKEN secret.
// All bot texts are in Uzbek; the voice call inside the Mini App supports Uzbek, Russian and English.

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!TOKEN) {
  console.error("TELEGRAM_BOT_TOKEN is not set (GitHub → Settings → Secrets and variables → Actions).");
  process.exit(1);
}
const APP_URL = process.env.APP_URL || "https://xrfc3006.github.io/sihat/";
const RUN_MS = Number(process.env.RUN_MINUTES || 340) * 60_000;
const API = `https://api.telegram.org/bot${TOKEN}`;

async function call(method, body = {}) {
  const r = await fetch(`${API}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({ ok: false }));
  if (!j.ok) console.warn(method, j.description || r.status);
  return j;
}

const esc = (s) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const openButton = { inline_keyboard: [[{ text: "Sihat ilovasini ochish", web_app: { url: APP_URL } }]] };

const welcome = (name) =>
  `<b>Assalomu alaykum${name ? ", " + esc(name) : ""}!</b>

Sihat — klinikangizning tibbiy navbatchi yordamchisi. U shikoyatingizni tinglab, mos mutaxassisni aniqlaydi va shifokor qabuliga yozib qo'yadi.

<b>Bu yerda siz:</b>
• qo'ng'iroq orqali shikoyatingizni aytib, qabulga yozilasiz (o'zbek, rus yoki ingliz tilida);
• simptomlaringizni tekshirib, qaysi mutaxassisga murojaat qilishni bilib olasiz;
• qabul va dori ichish vaqtida eslatma olasiz.

Holat jiddiy yoki shoshilinch bo'lsa, Sihat sizni darhol klinika navbatchi operatoriga ulaydi.

<i>Sihat tashxis qo'ymaydi va dori tavsiya qilmaydi. Davolash bo'yicha qarorni faqat shifokor qabul qiladi.</i>

Boshlash uchun quyidagi tugmani bosing.`;

const help = `<b>Sihat — klinika yordamchisi</b>

• Qabulga yozilish: ilovada «Sihatga qo'ng'iroq» tugmasini bosing va shikoyatingizni ayting.
• Simptomlarni tekshirish: ilovaning «Simptomlar» bo'limi.
• Qabullar va dorilar: «Qabullar» va «Dorilar» bo'limlari.

Savollar bo'yicha klinika qabulxonasiga murojaat qiling.`;

const other = `Murojaatingiz uchun rahmat. Shifokor qabuliga yozilish yoki Sihat bilan bog'lanish uchun quyidagi tugmani bosing.`;

async function handle(u) {
  const m = u.message;
  if (!m || !m.chat || m.chat.type !== "private") return;
  // don't answer very old messages after a restart
  if (Date.now() / 1000 - m.date > 24 * 3600) return;
  const text = (m.text || "").trim();
  const name = m.from?.first_name;
  let reply = other;
  if (/^\/start\b/.test(text)) reply = welcome(name);
  else if (/^\/(yordam|help)\b/.test(text)) reply = help;
  await call("sendMessage", { chat_id: m.chat.id, text: reply, parse_mode: "HTML", reply_markup: openButton, link_preview_options: { is_disabled: true } });
}

async function main() {
  await call("deleteWebhook", { drop_pending_updates: false });
  await call("setMyCommands", {
    commands: [
      { command: "start", description: "Botni ishga tushirish" },
      { command: "yordam", description: "Bot haqida ma'lumot" },
    ],
  });
  const until = Date.now() + RUN_MS;
  let offset = 0;
  console.log("Sihat bot is running until", new Date(until).toISOString());
  while (Date.now() < until) {
    const j = await call("getUpdates", { offset, timeout: 50, allowed_updates: ["message"] });
    if (!j.ok) {
      await new Promise((r) => setTimeout(r, 5000));
      continue;
    }
    for (const u of j.result) {
      offset = u.update_id + 1;
      try {
        await handle(u);
      } catch (e) {
        console.warn("handle failed", e);
      }
    }
  }
  // confirm the last updates so the next run doesn't answer them twice
  if (offset) await call("getUpdates", { offset, timeout: 0 });
  console.log("Run finished; the next scheduled run continues.");
}

main();
