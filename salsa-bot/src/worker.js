// Salsa Mexicana - Telegram order bot (demo)
// Flow: menu -> POST /order -> t.me/<bot>?start=<id> -> guest confirmation + kitchen group
//       -> dessert offer (DESSERT_MIN) -> review request (REVIEW_MIN)
// Secrets (set in Cloudflare dashboard, never in code): BOT_TOKEN, ANTHROPIC_API_KEY (optional, enables AI)
import MENU_TXT from "./menu.txt";
import PRICES from "./prices.json";

const L = {
  ru: {
    accepted: "✅ Заказ передан на кухню. Оплата у официанта.",
    kitchenOk: "👨‍🍳 Кухня приняла ваш заказ и уже готовит!",
    waiterBtn: "🙋 Позвать официанта", billBtn: "🧾 Попросить счёт", menuBtn: "📖 Открыть меню",
    waiterOk: "🙋 Официант уже идёт к вашему столику.",
    billOk: "🧾 Счёт сейчас принесут.",
    dessertQ: "Как вам блюда? 😊\nМожет, что-нибудь сладкое на десерт?",
    noThanks: "Нет, спасибо",
    dessertOk: (n) => `Отлично! ${n} уже готовим 🙌`,
    dessertNo: "Хорошо! Если что-то понадобится, нажмите кнопку ниже.",
    reviewQ: "Спасибо, что выбрали Salsa Mexicana! 🌮\n\n🍨 Мороженое в подарок:\n1. Оставьте отзыв на Яндекс или Google Картах (кнопки ниже).\n2. Пришлите скриншот отзыва сюда, в этот чат.\n3. Выберите вкус - и мы принесём мороженое к вашему столику.",
    shotQ: "Спасибо за отзыв! 🙏 Выберите вкус мороженого:",
    flavors: ["Ванильное", "Шоколадное", "Клубничное"],
    giftOk: (f) => `🍨 ${f} мороженое уже несём к вашему столику!`,
    giftDone: "Мороженое за отзыв уже получено в этот визит 🙂 Спасибо!",
    hello: "Привет! Это бот Salsa Mexicana 🌮\nОткройте меню, соберите заказ и нажмите «Отправить» - заказ придёт сюда и сразу на кухню.",
    notFound: "Не нашёл этот заказ - возможно, ссылка устарела. Отправьте заказ из меню ещё раз.",
    free: "Я передал ваше сообщение персоналу 👍",
  },
  en: {
    accepted: "✅ Your order has been sent to the kitchen. Pay the waiter.",
    kitchenOk: "👨‍🍳 The kitchen has accepted your order and is cooking!",
    waiterBtn: "🙋 Call a waiter", billBtn: "🧾 Ask for the bill", menuBtn: "📖 Open menu",
    waiterOk: "🙋 A waiter is on the way to your table.",
    billOk: "🧾 Your bill is on the way.",
    dessertQ: "How is everything? 😊\nWould you like something sweet for dessert?",
    noThanks: "No, thanks",
    dessertOk: (n) => `Great! ${n} is being prepared 🙌`,
    dessertNo: "Sure! If you need anything, tap a button below.",
    reviewQ: "Thank you for choosing Salsa Mexicana! 🌮\n\n🍨 Free ice cream:\n1. Leave a review on Google Maps (button below).\n2. Send a screenshot of your review here, in this chat.\n3. Pick a flavour - and we'll bring the ice cream to your table.",
    shotQ: "Thank you for your review! 🙏 Pick an ice cream flavour:",
    flavors: ["Vanilla", "Chocolate", "Strawberry"],
    giftOk: (f) => `🍨 ${f} ice cream is on its way to your table!`,
    giftDone: "You've already got your ice cream for a review this visit 🙂 Thank you!",
    hello: "Hi! This is the Salsa Mexicana bot 🌮\nOpen the menu, build your order and tap Send - it will come here and straight to the kitchen.",
    notFound: "I couldn't find this order - the link may be outdated. Please send it from the menu again.",
    free: "I've passed your message to the staff 👍",
  },
  th: {
    accepted: "✅ ส่งออเดอร์ไปที่ครัวแล้ว ชำระเงินกับพนักงาน",
    kitchenOk: "👨‍🍳 ครัวรับออเดอร์แล้ว กำลังทำอาหารให้ค่ะ",
    waiterBtn: "🙋 เรียกพนักงาน", billBtn: "🧾 เช็คบิล", menuBtn: "📖 เปิดเมนู",
    waiterOk: "🙋 พนักงานกำลังไปที่โต๊ะของคุณค่ะ",
    billOk: "🧾 พนักงานกำลังนำบิลไปให้ค่ะ",
    dessertQ: "อาหารเป็นอย่างไรบ้างคะ 😊\nรับของหวานเพิ่มไหมคะ",
    noThanks: "ไม่เป็นไร ขอบคุณ",
    dessertOk: (n) => `เยี่ยมเลย! กำลังเตรียม ${n} ให้ค่ะ 🙌`,
    dessertNo: "ได้เลยค่ะ ต้องการอะไรเพิ่มกดปุ่มด้านล่างได้เลย",
    reviewQ: "ขอบคุณที่เลือก Salsa Mexicana ค่ะ 🌮\n\n🍨 รับไอศกรีมฟรี:\n1. รีวิวร้านบน Google Maps (ปุ่มด้านล่าง)\n2. ส่งสกรีนช็อตรีวิวมาที่แชทนี้\n3. เลือกรสชาติ แล้วเราจะนำไอศกรีมไปเสิร์ฟที่โต๊ะค่ะ",
    shotQ: "ขอบคุณสำหรับรีวิวค่ะ 🙏 เลือกรสไอศกรีมได้เลย",
    flavors: ["วานิลลา", "ช็อกโกแลต", "สตรอว์เบอร์รี่"],
    giftOk: (f) => `🍨 กำลังนำไอศกรีม${f}ไปเสิร์ฟที่โต๊ะค่ะ`,
    giftDone: "คุณรับไอศกรีมจากรีวิวในรอบนี้แล้วค่ะ 🙂 ขอบคุณค่ะ",
    hello: "สวัสดีค่ะ นี่คือบอทของ Salsa Mexicana 🌮\nเปิดเมนู เลือกอาหาร แล้วกดส่ง ออเดอร์จะมาที่นี่และส่งเข้าครัวทันที",
    notFound: "ไม่พบออเดอร์นี้ กรุณาส่งออเดอร์จากเมนูอีกครั้ง",
    free: "ส่งข้อความของคุณให้พนักงานแล้วค่ะ 👍",
  },
};
const T = (lang) => L[lang] || L.en;
const FLAV_TH = ["วานิลลา", "ช็อกโกแลต", "สตรอว์เบอร์รี่"];
const IG = "https://www.instagram.com/salsamexicanapatong/", FB = "https://www.facebook.com/Salsamexicanapatong";
const SOCIAL = {
  ru: `Будем на связи! 🌮\n\nПодпишитесь на <a href="${IG}">Salsa Mexicana в Instagram</a> и <a href="${FB}">Salsa Mexicana в Facebook</a> - там мы первыми показываем:\n🔥 акции и скидки\n🌯 новые блюда\n🎉 вечеринки и мероприятия`,
  en: `Let's stay in touch! 🌮\n\nFollow <a href="${IG}">Salsa Mexicana on Instagram</a> and <a href="${FB}">Salsa Mexicana on Facebook</a> to be the first to see:\n🔥 deals and discounts\n🌯 new dishes\n🎉 parties and events`,
  th: `ติดตามเราไว้นะคะ 🌮\n\nกดติดตาม <a href="${IG}">Salsa Mexicana บน Instagram</a> และ <a href="${FB}">Salsa Mexicana บน Facebook</a> แล้วคุณจะเห็นก่อนใคร:\n🔥 โปรโมชั่นและส่วนลด\n🌯 เมนูใหม่\n🎉 ปาร์ตี้และอีเวนต์`,
};

const DESSERTS = [
  { id: "d1", ru: "Шоколадный шейк", en: "Chocolate Shake", th: "เชคช็อกโกแลต", p: 150, img: "312_chocolate-shake_v2.jpg" },
  { id: "d2", ru: "Банановый шейк", en: "Banana Milk Shake", th: "มิลค์เชคกล้วย", p: 150, img: "310_banana-milk-shake.jpg" },
];

const esc = (s) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", ...cors } });

async function secretOf(token) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("salsa:" + token));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
}
async function tg(env, method, body) {
  const r = await fetch(`${env.TG_API || "https://api.telegram.org"}/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  return r.json();
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (!env.BOT_TOKEN) return json({ ok: false, error: "BOT_TOKEN secret is not set" }, 500);
    const stub = env.STORE.get(env.STORE.idFromName("main"));

    if (url.pathname === "/order" && req.method === "POST") {
      const body = await req.text();
      if (body.length > 12000) return json({ ok: false, error: "too large" }, 413);
      let o; try { o = JSON.parse(body); } catch { return json({ ok: false }, 400); }
      const r = await stub.fetch("https://do/order", { method: "POST", body: JSON.stringify(o) });
      const { id } = await r.json();
      return json({ ok: true, id, url: `https://t.me/${env.BOT_USERNAME}?start=${id}` });
    }
    if (url.pathname === "/tg" && req.method === "POST") {
      if (req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== (await secretOf(env.BOT_TOKEN))) return new Response("forbidden", { status: 403 });
      await stub.fetch("https://do/tg", { method: "POST", body: await req.text() });
      return new Response("ok");
    }
    if (url.pathname === "/setup") {
      const hook = await tg(env, "setWebhook", {
        url: `${url.origin}/tg`, secret_token: await secretOf(env.BOT_TOKEN),
        allowed_updates: ["message", "callback_query", "my_chat_member"], drop_pending_updates: true,
      });
      await tg(env, "setMyCommands", { commands: [{ command: "menu", description: "Menu / Меню / เมนู" }] });
      await tg(env, "setMyCommands", { commands: [{ command: "kitchen", description: "Сделать эту группу кухней" }], scope: { type: "all_group_chats" } });
      const me = await tg(env, "getMe", {});
      return json({ webhook: hook, bot: me.result && me.result.username });
    }
    return new Response("Salsa bot is running");
  },
};

export class Store {
  constructor(state, env) { this.s = state.storage; this.env = env; }

  async fetch(req) {
    const p = new URL(req.url).pathname;
    const body = await req.json();
    if (p === "/order") return Response.json({ id: await this.saveOrder(body) });
    if (p === "/tg") { try { await this.update(body); } catch (e) { console.log("update error", e && e.stack); } return new Response("ok"); }
    return new Response("?", { status: 404 });
  }

  async saveOrder(o) {
    const id = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
    const order = {
      lang: ["ru", "en", "th"].includes(o.lang) ? o.lang : "en",
      table: String(o.table || "").slice(0, 8),
      guest: String(o.guest || "").slice(0, 4000),
      th: String(o.th || "").slice(0, 4000),
      at: Date.now(),
    };
    await this.s.put("o:" + id, order);
    await this.addTask({ at: Date.now() + 864e5, type: "expire", id });
    return id;
  }

  // ---------- tasks / alarm ----------
  async addTask(t) {
    const tasks = (await this.s.get("tasks")) || [];
    tasks.push(t); tasks.sort((a, b) => a.at - b.at);
    await this.s.put("tasks", tasks);
    await this.s.setAlarm(tasks[0].at);
  }
  async alarm() {
    let tasks = (await this.s.get("tasks")) || [];
    const now = Date.now();
    const due = tasks.filter((t) => t.at <= now);
    tasks = tasks.filter((t) => t.at > now);
    await this.s.put("tasks", tasks);
    if (tasks.length) await this.s.setAlarm(tasks[0].at);
    for (const t of due) {
      try {
        if (t.type === "expire") await this.s.delete("o:" + t.id);
        if (t.type === "dessert") await this.offerDessert(t.chat);
        if (t.type === "review") await this.askReview(t.chat);
        if (t.type === "social") await this.askSocial(t.chat);
      } catch (e) { console.log("task error", e && e.stack); }
    }
  }

  // ---------- telegram ----------
  async update(u) {
    if (u.callback_query) return this.callback(u.callback_query);
    const m = u.message;
    if (!m || !m.chat) return;
    const text = (m.text || "").trim();
    const isGroup = m.chat.type === "group" || m.chat.type === "supergroup";

    if (isGroup) {
      if (/^\/kitchen(@\w+)?$/i.test(text)) {
        await this.s.put("kitchen", m.chat.id);
        await tg(this.env, "sendMessage", { chat_id: m.chat.id, text: "✅ กลุ่มนี้ตั้งเป็นครัวแล้ว ออเดอร์ใหม่จะมาที่นี่\n✅ Эта группа теперь кухня: сюда будут приходить заказы." });
      }
      return;
    }

    const chat = m.chat.id;
    const st = (await this.s.get("u:" + chat)) || {};
    const lang = st.lang || (m.from && m.from.language_code === "ru" ? "ru" : m.from && m.from.language_code === "th" ? "th" : "en");

    const start = text.match(/^\/start(?:\s+([A-Za-z0-9]+))?/);
    const wm = start && start[1] && start[1].match(/^w(\d{1,4})(ru|en|th)?$/);
    if (wm) return this.callWaiter(chat, m.from, wm[1], wm[2] || lang);
    if (start && start[1]) return this.takeOrder(chat, m.from, start[1]);
    if (/^\/reset/.test(text)) {
      await this.s.delete("u:" + chat);
      return tg(this.env, "sendMessage", { chat_id: chat, text: "🔄 Demo reset. Send a new order from the menu." });
    }
    if (start || /^\/menu/.test(text)) {
      return tg(this.env, "sendMessage", { chat_id: chat, text: T(lang).hello, reply_markup: { inline_keyboard: [[{ text: T(lang).menuBtn, url: this.env.MENU_URL }]] } });
    }
    if (m.photo && m.photo.length) return this.reviewShot(chat, m, st, lang);
    if (text && !text.startsWith("/")) {
      const det = /[\u0400-\u04FF]/.test(text) ? "ru" : /[\u0E00-\u0E7F]/.test(text) ? "th" : /[a-z]/i.test(text) ? "en" : null;
      if (det && det !== st.lang) { st.lang = det; await this.s.put("u:" + chat, st); }
      if (this.env.ANTHROPIC_API_KEY) return this.ai(chat, m.from, st, text, det || lang);
    }
    const lang2 = st.lang || lang;
    // free text without AI: forward to staff
    const k = await this.s.get("kitchen");
    if (k && text) {
      await tg(this.env, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `💬 ${st.table ? "โต๊ะ " + esc(st.table) + " - " : ""}${this.who(m.from, chat)}:\n${esc(text)}` });
    }
    return tg(this.env, "sendMessage", { chat_id: chat, text: T(lang2).free, reply_markup: this.guestKb(lang2) });
  }

  // ---------- AI ----------
  async ai(chat, from, st, text, lang) {
    await tg(this.env, "sendChatAction", { chat_id: chat, action: "typing" });
    const sys = [
      { type: "text", text: `You are the friendly assistant of Salsa Mexicana, a Mexican & Thai restaurant in Patong, Phuket. You chat with a guest who is sitting at a table and orders through this Telegram bot.
Rules:
- Reply in the guest's language (${lang === "ru" ? "Russian" : lang === "th" ? "Thai" : "English"} unless the guest clearly writes in another language). Warm and short. No markdown (no *, #, **).
- Formatting: whenever you mention 2 or more dishes, drinks or options, DO NOT list them inside "reply". Put a short intro in "reply", each option as a separate string in "list" (format "Name - price ฿", variants "Name - 120 / 190 ฿", max 8, pick the most relevant), and the closing question in "outro". A single item or a simple answer: only "reply", 1-2 sentences.
- Only talk about the restaurant, its menu, the order and the visit. Politely decline anything unrelated.
- Use ONLY dishes and prices from the MENU below. Never invent dishes, prices, ingredients you don't see, opening hours, discounts or promotions. Prices are in Thai baht (฿). Payment is to the waiter.
- If you don't know something (allergens beyond the description, hours, Wi-Fi, parking, booking, anything about staff), say you will ask the staff and put a short Thai note for them in "staff".
- When the guest wants to order or add something, put it in "add" (menu index, variant name exactly as in the menu or null, quantity, optional note in Thai like "ไม่ใส่ผักชี") and in "reply" restate it with the price and ask to confirm with the button. Do not say it is already ordered.
- You may suggest ONE fitting extra (e.g. a drink to spicy food) when natural, never pushy.
- If the guest asks for a waiter or the bill, tell them to press the button below.
RESTAURANT INFO (true facts you may use):
- 🍨 FREE ICE CREAM FOR A REVIEW: the guest leaves a review on Google Maps or Yandex Maps, sends a screenshot of the review to this chat, then picks a flavour - vanilla, chocolate or strawberry - and staff bring it to the table. Ice cream is not sold separately, it is only this gift. When asked, explain these steps and say the review buttons were/will be sent in this chat; the guest can send the screenshot here any time.
- Specials: Frozen lime Margarita (with salted rim), Sizzling Fajitas (our Mexican bestseller), Tom Yum Goong (authentic Thai soup with shrimp).
${this.env.EXTRA_INFO ? "- " + this.env.EXTRA_INFO + "\n" : ""}- Guest table: ${st.table || "unknown"}. If they order and the table is unknown, ask for the table number and set "table" when they tell you.
Always answer by calling the "respond" tool exactly once. Put the text for the guest only in "reply".` },
      { type: "text", text: "MENU (index|category|English|Russian|Thai|price ฿ or variants|description):\n" + MENU_TXT, cache_control: { type: "ephemeral" } },
    ];
    const hist = (st.h || []).slice(-10);
    const msgs = [...hist, { role: "user", content: text }];
    let out = null;
    try {
      const r = await fetch((this.env.ANTHROPIC_URL || "https://api.anthropic.com") + "/v1/messages", {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": this.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({
          model: this.env.AI_MODEL || "claude-haiku-5-5", max_tokens: 1024, system: sys, messages: msgs,
          tools: [{
            name: "respond", description: "Send the reply to the guest and optional actions.",
            input_schema: {
              type: "object",
              properties: {
                reply: { type: "string", description: "Intro / answer for the guest, plain text, no lists" },
                list: { type: "array", items: { type: "string" }, description: "Options when 2+ items are mentioned, each 'Name - price ฿'" },
                outro: { type: "string", description: "Short closing question, optional" },
                add: { type: "array", description: "Items the guest wants to add (empty if none)", items: { type: "object", properties: { i: { type: "integer" }, v: { type: ["string", "null"] }, q: { type: "integer" }, note: { type: "string" } }, required: ["i", "q"] } },
                staff: { type: "string", description: "Short Thai note for staff, empty if not needed" },
                table: { type: "string", description: "Table number if the guest just told it, else empty" },
              },
              required: ["reply"],
            },
          }],
          tool_choice: { type: "tool", name: "respond" },
        }),
      });
      const j = await r.json();
      const tu = (j.content || []).find((c) => c.type === "tool_use");
      if (tu && tu.input) out = tu.input;
      else {
        const raw = (j.content || []).map((c) => c.text || "").join("");
        const mm = raw.match(/\{[\s\S]*\}/);
        try { out = mm ? JSON.parse(mm[0]) : null; } catch { out = null; }
        if (!out && raw) out = { reply: raw.split("{")[0].trim() };
      }
      if (!r.ok) console.log("ai error", JSON.stringify(j).slice(0, 500));
    } catch (e) { console.log("ai fail", e && e.stack); }
    if (!out || !out.reply) {
      const k = await this.s.get("kitchen");
      if (k) await tg(this.env, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `💬 ${st.table ? "โต๊ะ " + esc(st.table) + " - " : ""}${this.who(from, chat)}:\n${esc(text)}` });
      return tg(this.env, "sendMessage", { chat_id: chat, text: T(lang).free, reply_markup: this.guestKb(lang) });
    }
    if (out.table) st.table = String(out.table).replace(/\D/g, "").slice(0, 4) || st.table;
    st.h = [...msgs, { role: "assistant", content: [out.reply, ...(Array.isArray(out.list) ? out.list.map((x) => "• " + x) : []), out.outro || ""].join("\n") }].slice(-12);
    const k = await this.s.get("kitchen");
    if (out.staff && k) await tg(this.env, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `❓ ${st.table ? "โต๊ะ " + esc(st.table) : "?"}: ${esc(out.staff)}\n💬 «${esc(text)}»\n👤 ${this.who(from, chat)}` });
    const add = (Array.isArray(out.add) ? out.add : []).map((a) => this.line(a)).filter(Boolean);
    let kb = this.guestKb(lang);
    if (add.length) {
      st.pend = add;
      const sum = add.reduce((x, a) => x + a.sum, 0);
      const t = { ru: ["✅ Добавить в заказ", "✖️ Отмена"], en: ["✅ Add to order", "✖️ Cancel"], th: ["✅ เพิ่มในออเดอร์", "✖️ ยกเลิก"] }[lang] || ["✅ Add to order", "✖️ Cancel"];
      kb = { inline_keyboard: [[{ text: `${t[0]} · ${sum} ฿`, callback_data: "p:ok" }, { text: t[1], callback_data: "p:no" }]] };
    }
    await this.s.put("u:" + chat, st);
    const list = (Array.isArray(out.list) ? out.list : []).map((x) => String(x).replace(/^[•*\-\s]+/, "").trim()).filter(Boolean).slice(0, 10);
    const body = String(out.reply).trim() + (list.length ? "\n\n" + list.map((x) => "• " + x).join("\n") : "") + (out.outro ? "\n\n" + String(out.outro).trim() : "");
    return tg(this.env, "sendMessage", { chat_id: chat, text: body.slice(0, 3800), reply_markup: kb });
  }

  line(a) {
    const it = PRICES[Number(a && a.i)];
    if (!it) return null;
    const q = Math.max(1, Math.min(20, Number(a.q) || 1));
    let p = it[2], vn = "";
    if (it[3] && it[3].length) {
      const v = it[3].find((x) => a.v && String(x[0]).toLowerCase() === String(a.v).toLowerCase()) || it[3][0];
      vn = v[2] || v[0]; p = v[1];
    }
    return { e: it[0], th: it[1], v: vn, q, p, sum: p * q, note: a.note ? String(a.note).slice(0, 120) : "" };
  }

  who(from, chat) {
    const name = esc([from && from.first_name, from && from.last_name].filter(Boolean).join(" ") || "Guest");
    return `<a href="tg://user?id=${chat}">${name}</a>` + (from && from.username ? ` (@${esc(from.username)})` : "");
  }
  guestKb(lang) {
    const t = T(lang);
    return { inline_keyboard: [[{ text: t.waiterBtn, callback_data: "w" }, { text: t.billBtn, callback_data: "b" }], [{ text: t.menuBtn, url: this.env.MENU_URL }]] };
  }

  async takeOrder(chat, from, id) {
    const o = await this.s.get("o:" + id);
    if (!o) return tg(this.env, "sendMessage", { chat_id: chat, text: T(from && from.language_code === "ru" ? "ru" : "en").notFound });
    if (o.taken) return; // repeated /start
    o.taken = chat; await this.s.put("o:" + id, o);
    const lang = o.lang;
    const st = (await this.s.get("u:" + chat)) || {};
    // new visit -> allow dessert / review again
    if (!st.visitAt || Date.now() - st.visitAt > Number(this.env.VISIT_GAP_MIN || 180) * 6e4) {
      st.visitAt = Date.now(); delete st.dessertPlanned; delete st.dessertAsked; delete st.reviewAsked; delete st.giftDone;
    }
    st.lang = lang; st.table = o.table; st.orders = (st.orders || 0) + 1;
    await this.s.put("u:" + chat, st);

    const t = T(lang);
    await tg(this.env, "sendMessage", { chat_id: chat, text: (o.guest ? o.guest + "\n\n" : "") + t.accepted, reply_markup: this.guestKb(lang) });

    const k = await this.s.get("kitchen");
    if (k) {
      await tg(this.env, "sendMessage", {
        chat_id: k, parse_mode: "HTML",
        text: `🆕 ${esc(o.th)}\n\n👤 ${this.who(from, chat)}`,
        reply_markup: { inline_keyboard: [[{ text: "✅ รับออเดอร์ / Принято", callback_data: "a:" + chat }]] },
      });
    }
    const now = Date.now();
    if (this.env.UPSELL === "1" && !st.dessertPlanned) {
      st.dessertPlanned = 1; await this.s.put("u:" + chat, st);
      await this.addTask({ at: now + Number(this.env.DESSERT_MIN || 25) * 6e4, type: "dessert", chat });
    }
    // review request after every order (no per-visit limit)
    await this.addTask({ at: now + Number(this.env.REVIEW_MIN || 70) * 6e4, type: "review", chat });
  }

  async callWaiter(chat, from, table, lang) {
    const st = (await this.s.get("u:" + chat)) || {};
    st.lang = lang; st.table = table; await this.s.put("u:" + chat, st);
    const k = await this.s.get("kitchen");
    if (k) await tg(this.env, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `🙋 โต๊ะ ${esc(table)}: เรียกพนักงาน\n👤 ${this.who(from, chat)}` });
    return tg(this.env, "sendMessage", { chat_id: chat, text: T(lang).waiterOk, reply_markup: this.guestKb(lang) });
  }

  async askSocial(chat) {
    const st = (await this.s.get("u:" + chat)) || {};
    if (st.socialAsked) return;
    st.socialAsked = 1; await this.s.put("u:" + chat, st);
    const lang = st.lang || "en";
    return tg(this.env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: SOCIAL[lang] || SOCIAL.en, link_preview_options: { is_disabled: true } });
  }

  async reviewShot(chat, m, st, lang) {
    const t = T(lang), k = await this.s.get("kitchen");
    const tbl = st.table ? `โต๊ะ ${esc(st.table)}` : "?";
    if (k) await tg(this.env, "sendPhoto", { chat_id: k, photo: m.photo[m.photo.length - 1].file_id, parse_mode: "HTML", caption: `📸 ${tbl}: สกรีนช็อตรีวิว (ตรวจสอบก่อนให้ไอศกรีม)\n👤 ${this.who(m.from, chat)}` });
    return tg(this.env, "sendMessage", { chat_id: chat, text: t.shotQ, reply_markup: { inline_keyboard: [t.flavors.map((f, i) => ({ text: "🍨 " + f, callback_data: "f:" + i }))] } });
  }

  async offerDessert(chat) {
    const st = (await this.s.get("u:" + chat)) || {};
    if (st.dessertAsked) return;
    st.dessertAsked = 1; await this.s.put("u:" + chat, st);
    const lang = st.lang || "en", t = T(lang);
    const rows = DESSERTS.map((d) => [{ text: d[lang] + (d.p ? ` - ${d.p} ฿` : ""), callback_data: "d:" + d.id }]);
    rows.push([{ text: t.noThanks, callback_data: "d:no" }]);
    const base = this.env.IMG_BASE || "";
    const pics = DESSERTS.filter((d) => d.img && base).map((d) => ({ type: "photo", media: base + d.img, caption: d[lang] + (d.p ? ` - ${d.p} ฿` : "") }));
    if (pics.length === 1) {
      return tg(this.env, "sendPhoto", { chat_id: chat, photo: pics[0].media, caption: t.dessertQ, reply_markup: { inline_keyboard: rows } });
    }
    if (pics.length > 1) await tg(this.env, "sendMediaGroup", { chat_id: chat, media: pics.slice(0, 10) });
    await tg(this.env, "sendMessage", { chat_id: chat, text: t.dessertQ, reply_markup: { inline_keyboard: rows } });
  }

  async askReview(chat) {
    const st = (await this.s.get("u:" + chat)) || {};
    const lang = st.lang || "en", t = T(lang);
    const g = { text: "⭐ Google", url: this.env.GOOGLE_REVIEW }, y = { text: "⭐ Яндекс Карты", url: this.env.YANDEX_REVIEW };
    const row = lang === "ru" ? [y, g] : [g];
    await this.addTask({ at: Date.now() + Number(this.env.SOCIAL_SEC || 600) * 1000, type: "social", chat });
    const pic = (this.env.IMG_BASE || "") + "dessert_icecream.jpg";
    const r = await tg(this.env, "sendPhoto", { chat_id: chat, photo: pic, caption: t.reviewQ, reply_markup: { inline_keyboard: [row] } });
    if (!r.ok) await tg(this.env, "sendMessage", { chat_id: chat, text: t.reviewQ, reply_markup: { inline_keyboard: [row] } });
  }

  async callback(q) {
    const data = q.data || "", msg = q.message, from = q.from;
    await tg(this.env, "answerCallbackQuery", { callback_query_id: q.id });
    if (!msg) return;

    // kitchen pressed "accepted"
    if (data.startsWith("a:")) {
      const guest = Number(data.slice(2));
      const by = esc([from.first_name, from.last_name].filter(Boolean).join(" "));
      await tg(this.env, "editMessageReplyMarkup", { chat_id: msg.chat.id, message_id: msg.message_id, reply_markup: { inline_keyboard: [[{ text: `✅ รับแล้ว - ${by}`, callback_data: "x" }]] } });
      const st = (await this.s.get("u:" + guest)) || {};
      await tg(this.env, "sendMessage", { chat_id: guest, text: T(st.lang).kitchenOk });
      return;
    }
    if (data === "x") return;

    const chat = msg.chat.id;
    const st = (await this.s.get("u:" + chat)) || {};
    const lang = st.lang || "en", t = T(lang);
    const k = await this.s.get("kitchen");
    const tbl = st.table ? `โต๊ะ ${esc(st.table)}` : "?";

    if (data === "w" || data === "b") {
      if (k) await tg(this.env, "sendMessage", { chat_id: k, parse_mode: "HTML", text: (data === "w" ? `🙋 ${tbl}: เรียกพนักงาน` : `🧾 ${tbl}: ขอเช็คบิล`) + `\n👤 ${this.who(from, chat)}` });
      await tg(this.env, "sendMessage", { chat_id: chat, text: data === "w" ? t.waiterOk : t.billOk });
      if (data === "b") await this.addTask({ at: Date.now() + 60e3, type: "review", chat });
      return;
    }
    if (data.startsWith("p:")) {
      await tg(this.env, "editMessageReplyMarkup", { chat_id: chat, message_id: msg.message_id, reply_markup: { inline_keyboard: [] } });
      const pend = st.pend; delete st.pend; await this.s.put("u:" + chat, st);
      const okT = { ru: ["✅ Добавлено, передал на кухню!", "Хорошо, отменил."], en: ["✅ Added and sent to the kitchen!", "OK, cancelled."], th: ["✅ เพิ่มแล้ว ส่งเข้าครัวแล้วค่ะ", "ยกเลิกแล้วค่ะ"] }[lang] || ["✅ Added!", "OK, cancelled."];
      if (data !== "p:ok" || !pend || !pend.length) return tg(this.env, "sendMessage", { chat_id: chat, text: okT[1], reply_markup: this.guestKb(lang) });
      const lines = pend.map((a, n) => `${n + 1}. ${esc(a.e)}${a.v ? " (" + esc(a.v) + ")" : ""}\nx ${a.q} = ${a.sum} ฿${a.note ? "\n⚠️ " + esc(a.note) : ""}`);
      const sum = pend.reduce((x, a) => x + a.sum, 0);
      if (k) await tg(this.env, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `➕ ${tbl}: เพิ่มออเดอร์\n${lines.join("\n\n")}\n\nรวม: ${sum} ฿\n👤 ${this.who(from, chat)}`, reply_markup: { inline_keyboard: [[{ text: "✅ รับออเดอร์ / Принято", callback_data: "a:" + chat }]] } });
      return tg(this.env, "sendMessage", { chat_id: chat, text: okT[0], reply_markup: this.guestKb(lang) });
    }
    if (data.startsWith("f:")) {
      await tg(this.env, "editMessageReplyMarkup", { chat_id: chat, message_id: msg.message_id, reply_markup: { inline_keyboard: [] } });
      const i = Number(data.slice(2)) || 0;
      if (k) await tg(this.env, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `🍨 ${tbl}: ไอศกรีมฟรี (รีวิว) - ${FLAV_TH[i]}\n👤 ${this.who(from, chat)}` });
      return tg(this.env, "sendMessage", { chat_id: chat, text: t.giftOk(t.flavors[i]), reply_markup: this.guestKb(lang) });
    }
    if (data.startsWith("d:")) {
      await tg(this.env, "editMessageReplyMarkup", { chat_id: chat, message_id: msg.message_id, reply_markup: { inline_keyboard: [] } });
      const d = DESSERTS.find((x) => "d:" + x.id === data);
      if (!d) return tg(this.env, "sendMessage", { chat_id: chat, text: t.dessertNo, reply_markup: this.guestKb(lang) });
      if (k) await tg(this.env, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `🍨 ${tbl}: เพิ่ม ${esc(d.th)} x 1${d.p ? ` = ${d.p} ฿` : ""}\n👤 ${this.who(from, chat)}` });
      await tg(this.env, "sendMessage", { chat_id: chat, text: t.dessertOk(d[lang]), reply_markup: this.guestKb(lang) });
    }
  }
}
