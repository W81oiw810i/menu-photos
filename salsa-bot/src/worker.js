// Salsa Mexicana - order bot for Telegram and LINE (demo)
// Flow: menu -> POST /order -> Telegram (t.me/<bot>?start=<id>) or LINE (oaMessage with "#<id>")
//       -> guest confirmation + Telegram kitchen group -> kitchen presses "accepted"
//       -> social links (SOCIAL_SEC after the staff accepted / pressed a quick button, once per visit)
// Secrets (set in Cloudflare dashboard, never in code):
//   BOT_TOKEN, ANTHROPIC_API_KEY (optional, enables AI), LINE_TOKEN + LINE_SECRET (optional, enables LINE)
import MENU_TXT from "./menu.txt";
import PRICES from "./prices.json";

const L = {
  ru: {
    accepted: "✅ Заказ передан на кухню. Оплата у официанта.",
    kitchenOk: "👨‍🍳 Кухня приняла ваш заказ и уже готовит!",
    waiterBtn: "🙋 Позвать официанта", billBtn: "🧾 Попросить счёт", menuBtn: "📖 Открыть меню",
    waiterOk: "🙋 Официант уже идёт к вашему столику.",
    billOk: "🧾 Счёт сейчас принесут.",
    waiterSent: "🙋 Вызов отправлен - официант скоро подойдёт.", billSent: "🧾 Запрос счёта отправлен - скоро принесём.",
    dessertQ: "Как вам блюда? 😊\nМожет, что-нибудь сладкое на десерт?",
    noThanks: "Нет, спасибо",
    dessertOk: (n) => `Отлично! ${n} уже готовим 🙌`,
    dessertNo: "Хорошо! Если что-то понадобится, нажмите кнопку ниже.",
    addFriend: "➕ Добавить в друзья",
    friendQ: "Добавьте нас в друзья в LINE, чтобы получать сообщения о заказе 👇",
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
    waiterSent: "🙋 Your call has been sent - a waiter will come shortly.", billSent: "🧾 Your bill request has been sent - we'll bring it shortly.",
    dessertQ: "How is everything? 😊\nWould you like something sweet for dessert?",
    noThanks: "No, thanks",
    dessertOk: (n) => `Great! ${n} is being prepared 🙌`,
    dessertNo: "Sure! If you need anything, tap a button below.",
    addFriend: "➕ Add friend",
    friendQ: "Add us as a friend on LINE to get updates about your order 👇",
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
    accepted: "✅ ส่งออเดอร์เข้าครัวแล้วค่ะ ชำระเงินกับพนักงานได้เลยค่ะ",
    kitchenOk: "👨‍🍳 ครัวรับออเดอร์แล้ว กำลังเตรียมอาหารให้ค่ะ",
    waiterBtn: "🙋 เรียกพนักงาน", billBtn: "🧾 เช็คบิล", menuBtn: "📖 เปิดเมนู",
    waiterOk: "🙋 พนักงานกำลังไปที่โต๊ะของคุณค่ะ",
    billOk: "🧾 พนักงานกำลังนำบิลไปให้ค่ะ",
    waiterSent: "🙋 ส่งเรียกพนักงานแล้วค่ะ รอสักครู่นะคะ", billSent: "🧾 ส่งคำขอเช็คบิลแล้วค่ะ รอสักครู่นะคะ",
    dessertQ: "อาหารเป็นอย่างไรบ้างคะ 😊\nรับของหวานเพิ่มไหมคะ",
    noThanks: "ไม่เป็นไร ขอบคุณ",
    dessertOk: (n) => `เยี่ยมเลย! กำลังเตรียม ${n} ให้ค่ะ 🙌`,
    dessertNo: "ได้เลยค่ะ ต้องการอะไรเพิ่ม กดปุ่มด้านล่างได้เลยค่ะ",
    addFriend: "➕ เพิ่มเพื่อน",
    friendQ: "เพิ่มเราเป็นเพื่อนใน LINE เพื่อรับการแจ้งเตือนเรื่องออเดอร์ค่ะ 👇",
    reviewQ: "ขอบคุณที่เลือก Salsa Mexicana ค่ะ 🌮\n\n🍨 รับไอศกรีมฟรี:\n1. รีวิวร้านบน Google Maps (ปุ่มด้านล่าง)\n2. ส่งสกรีนช็อตรีวิวมาที่แชทนี้\n3. เลือกรสชาติ แล้วเราจะนำไอศกรีมไปเสิร์ฟที่โต๊ะค่ะ",
    shotQ: "ขอบคุณสำหรับรีวิวค่ะ 🙏 เลือกรสไอศกรีมได้เลย",
    flavors: ["วานิลลา", "ช็อกโกแลต", "สตรอว์เบอร์รี่"],
    giftOk: (f) => `🍨 กำลังนำไอศกรีม${f}ไปเสิร์ฟที่โต๊ะค่ะ`,
    giftDone: "คุณรับไอศกรีมจากรีวิวในรอบนี้แล้วค่ะ 🙂 ขอบคุณค่ะ",
    hello: "สวัสดีค่ะ นี่คือแชทบอทของร้าน Salsa Mexicana 🌮\nเปิดเมนู เลือกอาหาร แล้วกด \"ส่ง\" ออเดอร์จะมาที่แชทนี้และส่งเข้าครัวทันทีค่ะ",
    notFound: "ไม่พบออเดอร์นี้ค่ะ ลิงก์อาจหมดอายุแล้ว กรุณาส่งออเดอร์จากเมนูอีกครั้งนะคะ",
    free: "ส่งข้อความของคุณให้พนักงานแล้วค่ะ 👍",
  },
};
const T = (lang) => L[lang] || L.en;
const FLAV_TH = ["วานิลลา", "ช็อกโกแลต", "สตรอว์เบอร์รี่"];
const IG = "https://www.instagram.com/salsamexicanapatong/", FB = "https://www.facebook.com/Salsamexicanapatong";
// LINE button colours in the "after the order" message: Yandex orange, Google green, Instagram pink, Facebook blue
const BTN_COLOR = { ya: "#FF6A00", go: "#34A853", ig: "#E1306C", fb: "#1877F2" };

const SOCIAL = {
  // ru: parts - plain text blocks and link lines {l: label, b: shorter LINE button label, u: link code}; links hidden in words (see askSocial)
  ru: [
    "Спасибо за заказ! ❤️\nУже готовим - скоро всё будет на вашем столе.\n\n🎁 Мороженое в подарок\nКогда вам принесут ваш заказ, оставьте отзыв на Яндекс Картах или Google Maps с фото блюда и покажите его официанту - он принесёт вам мороженое.",
    { l: "⭐ Оставить отзыв в Яндекс Картах", b: "⭐ Отзыв в Яндекс Картах", u: "ya" }, { l: "⭐ Оставить отзыв в Google Maps", b: "⭐ Отзыв в Google Maps", u: "go" },
    "Пока ждёте, подпишитесь на нас - там мы первыми рассказываем об акциях, новых блюдах и вечеринках:",
    { l: "📷 Instagram", u: "ig" }, { l: "👍 Facebook", u: "fb" },
    "С любовью, команда Salsa Mexicana 🌮",
  ],
  en: [
    "Thank you for your order! ❤️\nWe're already cooking - everything will be on your table soon.\n\n🎁 Free ice cream\nWhen your order arrives, leave a review with a photo of your dish on Yandex Maps or Google Maps and show it to your waiter - they'll bring you an ice cream.",
    { l: "⭐ Leave a review on Yandex Maps", b: "⭐ Review on Yandex Maps", u: "ya" }, { l: "⭐ Leave a review on Google Maps", b: "⭐ Review on Google Maps", u: "go" },
    "While you wait, follow us - that's where we share deals, new dishes and parties first:",
    { l: "📷 Instagram", u: "ig" }, { l: "👍 Facebook", u: "fb" },
    "With love, the Salsa Mexicana team 🌮",
  ],
  th: [
    "ขอบคุณสำหรับออเดอร์ค่ะ ❤️\nเรากำลังเตรียมอาหาร อีกสักครู่จะนำไปเสิร์ฟที่โต๊ะค่ะ\n\n🎁 รับไอศกรีมฟรี\nเมื่อได้รับอาหารแล้ว รีวิวร้านบน Yandex Maps หรือ Google Maps พร้อมแนบรูปอาหาร แล้วโชว์รีวิวให้พนักงานดู พนักงานจะนำไอศกรีมมาเสิร์ฟให้ค่ะ",
    { l: "⭐ รีวิวร้านบน Yandex Maps", u: "ya" }, { l: "⭐ รีวิวร้านบน Google Maps", u: "go" },
    "ระหว่างรอ กดติดตามเราได้เลยค่ะ เราแจ้งโปรโมชั่น เมนูใหม่ และปาร์ตี้ที่นี่ก่อนใคร:",
    { l: "📷 Instagram", u: "ig" }, { l: "👍 Facebook", u: "fb" },
    "ด้วยรัก จากทีมงาน Salsa Mexicana 🌮",
  ],
};

const DESSERTS = [
  { id: "d1", ru: "Шоколадный шейк", en: "Chocolate Shake", th: "ช็อกโกแลตปั่น", p: 150, img: "312_chocolate-shake_v2.jpg" },
  { id: "d2", ru: "Банановый шейк", en: "Banana Milk Shake", th: "กล้วยปั่นนมสด", p: 150, img: "310_banana-milk-shake.jpg" },
];

const esc = (s) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", ...cors } });

async function secretOf(token) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("salsa:" + token));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
}
const isLine = (chat) => String(chat).startsWith("L:");
// quick replies the staff can send from the kitchen group with one tap
const QUICK = {
  t: { th: "⏱ 15 นาที", ru: "⏱ Ваш заказ готовится, он будет у вас примерно через 15 минут.", en: "⏱ Your order is being prepared, it will be with you in about 15 minutes." },
  n: { th: "❌ ของหมด", ru: "😔 К сожалению, одной из позиций вашего заказа сейчас нет. Официант подойдёт и предложит замену.", en: "😔 Sorry, one of the items in your order is not available right now. A waiter will come and suggest a replacement." },
  c: { th: "🙋 ไปที่โต๊ะ", ru: "🙋 Официант уже идёт к вашему столику.", en: "🙋 A waiter is on the way to your table." },
  b: { th: "🧾 นำบิลไป", ru: "🧾 Счёт сейчас принесут.", en: "🧾 Your bill is on the way." },
};
const QUICK_TH = {
  t: "⏱ กำลังเตรียมอาหารให้ค่ะ อีกประมาณ 15 นาทีจะได้รับอาหารค่ะ",
  n: "😔 ขออภัยค่ะ มีบางรายการในออเดอร์หมดชั่วคราว พนักงานจะไปแนะนำเมนูทดแทนค่ะ",
  c: "🙋 พนักงานกำลังไปที่โต๊ะของคุณค่ะ",
  b: "🧾 พนักงานกำลังนำบิลไปให้ค่ะ",
};
const qkb = (g) => [[{ text: "⏱ 15 นาที / 15 мин", callback_data: "q:t:" + g }, { text: "❌ หมด / Нет в наличии", callback_data: "q:n:" + g }], [{ text: "🙋 ไปที่โต๊ะ / Иду к столу", callback_data: "q:c:" + g }]];
// staff button under a "bill" call from the guest
const billKb = (g) => [{ text: "🧾 นำบิลไป / Несу счёт", callback_data: "q:b:" + g }];
const LANG_NAME = { ru: "Russian", en: "English", th: "Thai" };
// always-visible guest buttons: LINE rich menu (image) and Telegram reply keyboard
const RM_VER = "v2";
const LINKBTN = {
  ig: { label: "📸 Instagram", open: { ru: "Salsa Mexicana в Instagram 👇", en: "Salsa Mexicana on Instagram 👇", th: "Salsa Mexicana บน Instagram 👇" }, btn: "📸 Instagram" },
  fb: { label: "👍 Facebook", open: { ru: "Salsa Mexicana в Facebook 👇", en: "Salsa Mexicana on Facebook 👇", th: "Salsa Mexicana บน Facebook 👇" }, btn: "👍 Facebook" },
  go: { label: "⭐ Google Maps", open: { ru: "Будем благодарны за отзыв в Google Maps ⭐", en: "We'd be grateful for a review on Google Maps ⭐", th: "ขอบคุณมากถ้าช่วยรีวิวเราบน Google Maps ค่ะ ⭐" }, btn: "⭐ Google Maps" },
  ya: { label: "⭐ Яндекс Карты", open: { ru: "Будем благодарны за отзыв в Яндекс Картах ⭐", en: "We'd be grateful for a review on Yandex Maps ⭐", th: "ขอบคุณมากถ้าช่วยรีวิวเราบน Yandex Maps ค่ะ ⭐" }, btn: "⭐ Яндекс Карты" },
};
let LAST_LINE_ERR = null;
async function lineApi(env, path, body) {
  const r = await fetch((env.LINE_API || "https://api.line.me") + path, {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + env.LINE_TOKEN }, body: JSON.stringify(body),
  });
  const t = await r.text();
  if (!r.ok) { console.log("line api", path, r.status, t.slice(0, 300)); LAST_LINE_ERR = { at: Date.now(), path: path.replace(/U[0-9a-f]{32}/g, "U…"), status: r.status, t: t.slice(0, 300) }; }
  return { ok: r.ok, t, status: r.status };
}
async function lineGet(env, path) {
  try {
    const r = await fetch((env.LINE_API || "https://api.line.me") + path, { headers: { Authorization: "Bearer " + env.LINE_TOKEN } });
    return r.ok ? r.json() : null;
  } catch { return null; }
}
async function lineSigOk(secret, raw, sig) {
  if (!sig) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw)));
  let b = ""; for (const x of mac) b += String.fromCharCode(x);
  return btoa(b) === sig;
}
const ORDER_TXT = { ru: "Мой заказ", en: "My order", th: "ออเดอร์ของฉัน" };
async function tg(env, method, body) {
  const r = await fetch(`${env.TG_API || "https://api.telegram.org"}/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  return r.json();
}

// QR menu on our own address (MENU_HOST, e.g. salsa.guideth.win): show the menu from GitHub Pages
async function serveMenu(req, env, url) {
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("method not allowed", { status: 405 });
  const base = (env.MENU_ORIGIN || "https://w81oiw810i.github.io/menu-photos").replace(/\/$/, "");
  const path = url.pathname === "/" ? "/salsa-menu-obsidian/" : url.pathname;
  const r = await fetch(base + path + url.search, { method: req.method, redirect: "manual", cf: { cacheTtl: 300 } });
  const h = new Headers(r.headers);
  const loc = h.get("Location");
  if (loc) {
    // keep the guest on our address when GitHub adds a trailing slash
    const t = new URL(loc, base + path);
    const prefix = new URL(base + "/").pathname;
    if (t.href.startsWith(base + "/")) h.set("Location", "/" + t.pathname.slice(prefix.length) + t.search);
  }
  // the menu page itself: phones and browsers must check for a new version every time
  // (otherwise they keep the old menu for hours after an update); pictures stay cached
  if ((h.get("Content-Type") || "").includes("text/html")) {
    h.set("Cache-Control", "no-cache");
    h.delete("Expires");
  }
  return new Response(r.body, { status: r.status, headers: h });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (env.MENU_HOST && url.hostname === env.MENU_HOST) return serveMenu(req, env, url);
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (!env.BOT_TOKEN) return json({ ok: false, error: "BOT_TOKEN secret is not set" }, 500);
    const stub = env.STORE.get(env.STORE.idFromName("main"));

    if (url.pathname === "/order" && req.method === "POST") {
      const body = await req.text();
      if (body.length > 12000) return json({ ok: false, error: "too large" }, 413);
      let o; try { o = JSON.parse(body); } catch { return json({ ok: false }, 400); }
      const r = await stub.fetch("https://do/order", { method: "POST", body: JSON.stringify(o) });
      const { id } = await r.json();
      const lang = ["ru", "en", "th"].includes(o.lang) ? o.lang : "en";
      const line = env.LINE_ID ? `https://line.me/R/oaMessage/${env.LINE_ID}/?${encodeURIComponent(ORDER_TXT[lang] + " #" + id)}` : null;
      return json({ ok: true, id, url: `https://t.me/${env.BOT_USERNAME}?start=${id}`, line });
    }
    if (url.pathname === "/line" && req.method === "POST") {
      const raw = await req.text();
      if (!env.LINE_SECRET || !(await lineSigOk(env.LINE_SECRET, raw, req.headers.get("x-line-signature")))) {
        await stub.fetch("https://do/diag", { method: "POST", body: JSON.stringify({ k: "lineBadSig", v: { at: Date.now(), secret_set: !!env.LINE_SECRET } }) }).catch(() => {});
        return new Response("forbidden", { status: 403 });
      }
      await stub.fetch("https://do/line", { method: "POST", body: raw });
      return new Response("ok");
    }
    if (url.pathname === "/tg" && req.method === "POST") {
      if (req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== (await secretOf(env.BOT_TOKEN))) return new Response("forbidden", { status: 403 });
      await stub.fetch("https://do/tg", { method: "POST", body: await req.text() });
      return new Response("ok");
    }
    if (url.pathname === "/status") {
      // read-only health check: no tokens in the answer
      const line = {};
      if (env.LINE_TOKEN) {
        const H = { Authorization: "Bearer " + env.LINE_TOKEN };
        const api = env.LINE_API || "https://api.line.me";
        const get = async (path) => { try { const r = await fetch(api + path, { headers: H }); return { status: r.status, body: await r.json().catch(() => null) }; } catch (e) { return { error: String(e) }; } };
        const info = await get("/v2/bot/info");
        line.token_ok = info.status === 200;
        line.bot = info.body && (info.body.basicId || info.body.message);
        const ep = await get("/v2/bot/channel/webhook/endpoint");
        line.webhook = ep.body;
        const q = await get("/v2/bot/message/quota"), c = await get("/v2/bot/message/quota/consumption");
        line.quota = q.body && q.body.value; line.used_this_month = c.body && c.body.totalUsage;
        if (url.searchParams.has("test")) {
          // LINE sends a signed test event to our webhook and tells us what it got back
          try { const r = await fetch(api + "/v2/bot/channel/webhook/test", { method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: "{}" }); line.webhook_test = await r.json(); } catch (e) { line.webhook_test = String(e); }
        }
      } else line.error = "LINE_TOKEN is not set";
      line.secret_set = !!env.LINE_SECRET;
      const tgInfo = await tg(env, "getWebhookInfo", {});
      const r = tgInfo.result || {};
      const telegram = { ok: tgInfo.ok, url_ok: !!r.url && r.url.endsWith("/tg"), pending: r.pending_update_count, last_error: r.last_error_message || null, last_error_at: r.last_error_date ? new Date(r.last_error_date * 1000).toISOString() : null };
      const d = await (await stub.fetch("https://do/diag", { method: "POST", body: "{}" })).json();
      return json({ now: new Date().toISOString(), line, telegram, store: d });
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

// English dish name -> Russian / Thai name from the menu; brands without a translation map to themselves,
// so that "Coffee" inside "Patron Coffee" stays untouched
const NAMES = new Map(MENU_TXT.split("\n").map((l) => l.split("|")).filter((c) => c.length > 4)
  .map((c) => [c[2].toLowerCase(), { ru: c[3] || c[2], th: c[4] || c[2] }]));
const NAME_RE = new RegExp("(?<![\\p{L}\\p{N}])(?:" + [...NAMES.keys()].sort((a, b) => b.length - a.length)
  .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?![\\p{L}\\p{N}])", "giu");
// safety net: the AI answered in Russian / Thai but left the dish names in English
function localNames(text, lang) {
  if (lang !== "ru" && lang !== "th") return text;
  return String(text).replace(NAME_RE, (m) => {
    const n = NAMES.get(m.toLowerCase())[lang];
    return n.toLowerCase() === m.toLowerCase() || text.includes(n) ? m : n; // the translated name is already there
  });
}
// language the answer is really written in (the guest may have switched)
const replyLang = (text, lang) => /[\u0400-\u04FF]/.test(text) ? "ru" : /[\u0E00-\u0E7F]/.test(text) ? "th" : /[a-z]/i.test(text) ? "en" : lang;

// safety net: the AI put several "Name 470 ฿" options in one sentence -> take them out as a list (one per line)
function splitPrices(reply) {
  const price = /\d[\d\s,]*\s*฿/g;
  const sents = reply.split(/(?<=[.!?:])\s+/);
  const sent = sents.find((x) => (x.match(price) || []).length >= 2);
  if (!sent) return null;
  const items = sent.split(/,\s+|;\s*|\s+(?:или|либо|or|and|หรือ|และ)\s+/i)
    .filter((p) => /฿/.test(p))
    .map((p) => p.replace(/^.*?(?:например|напр\.|e\.g\.|for example|such as|у нас есть|we have|there are|เช่น|มี)[,:]?\s*/i, "")
      .replace(/\s+(?:за|for|ราคา)\s+(?=\d)/i, " - ").replace(/[.!?]+$/, "").trim())
    .filter(Boolean);
  if (items.length < 2) return null;
  // keep the text before the options, the options one per line, then the text after them
  const at = reply.indexOf(sent);
  const before = reply.slice(0, at).trim(), after = reply.slice(at + sent.length).trim();
  return { reply: before || "👇", list: items, outro: after };
}

export class Store {
  constructor(state, env) { this.s = state.storage; this.env = env; }

  async fetch(req) {
    const p = new URL(req.url).pathname;
    const body = await req.json();
    if (p === "/diag") {
      if (body.k) { await this.s.put("diag:" + body.k, body.v); return new Response("ok"); }
      const keys = ["lineEvent", "lineBadSig", "lineErr", "order", "ai"], out = {};
      for (const k of keys) { const v = await this.s.get("diag:" + k); if (v) out[k] = { ...v, at: new Date(v.at).toISOString() }; }
      out.kitchen_set = !!(await this.s.get("kitchen"));
      return Response.json(out);
    }
    if (p === "/order") { const id = await this.saveOrder(body); await this.s.put("diag:order", { at: Date.now() }); return Response.json({ id }); }
    if (p === "/tg") { try { await this.update(body); } catch (e) { console.log("update error", e && e.stack); } return new Response("ok"); }
    if (p === "/line") {
      await this.s.put("diag:lineEvent", { at: Date.now(), n: (body.events || []).length, types: (body.events || []).map((e) => e.type + (e.message ? ":" + e.message.type : "")).join(",") });
      for (const ev of body.events || []) { try { await this.lineEvent(ev); } catch (e) { console.log("line error", e && e.stack); } }
      return new Response("ok");
    }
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
        // "review" tasks: ice-cream-for-review module removed, old queued tasks are ignored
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
        return;
      }
      // staff replied (Reply) to a bot message about a guest -> send it to that guest, translated
      if (m.reply_to_message && text && !text.startsWith("/")) {
        const guest = await this.s.get("km:" + m.reply_to_message.message_id);
        if (guest) return this.staffSay(m, guest, text);
      }
      return;
    }

    const chat = m.chat.id;
    const st = (await this.s.get("u:" + chat)) || {};
    const lang = st.lang || (m.from && m.from.language_code === "ru" ? "ru" : m.from && m.from.language_code === "th" ? "th" : "en");

    const start = text.match(/^\/start(?:\s+([A-Za-z0-9]+))?/);
    const wm = start && start[1] && start[1].match(/^w(\d{0,4})(ru|en|th)?$/);
    if (wm) return this.callWaiter(chat, m.from, wm[1], wm[2] || lang);
    if (start && start[1]) return this.takeOrder(chat, m.from, start[1]);
    if (start || /^\/menu/.test(text)) {
      return this.out(chat, { text: T(lang).hello, kb: [[{ t: T(lang).menuBtn, u: await this.menuUrl(chat) }]] });
    }
    if (m.photo && m.photo.length) return this.reviewShot(chat, m.from, st, lang, { tg: m.photo[m.photo.length - 1].file_id });
    return this.onText(chat, m.from, st, text, lang);
  }

  // ---------- LINE ----------
  async lineEvent(ev) {
    const src = ev.source || {};
    if (src.type !== "user" || !src.userId) return;
    const chat = "L:" + src.userId;
    this.ctx = ev.replyToken ? { chat, token: ev.replyToken, msgs: [] } : null;
    try {
      const st = (await this.s.get("u:" + chat)) || {};
      if (!st.name) {
        const p = await lineGet(this.env, "/v2/bot/profile/" + src.userId);
        st.name = (p && p.displayName) || "LINE guest";
        if (!st.lang && p && p.language) st.lang = p.language.startsWith("ru") ? "ru" : p.language.startsWith("th") ? "th" : "en";
        await this.s.put("u:" + chat, st);
      }
      if (ev.type === "follow" || ev.type === "unfollow") { st.friend = ev.type === "follow" ? 1 : 0; await this.s.put("u:" + chat, st); }
      const from = { first_name: st.name };
      const lang = st.lang || "en";
      this.rm = await this.linkRichMenu(chat, lang);
      Object.assign(st, (await this.s.get("u:" + chat)) || {});
      if (ev.type === "follow") await this.out(chat, { text: T(lang).hello, gk: lang });
      else if (ev.type === "postback") await this.action(chat, from, (ev.postback && ev.postback.data) || "");
      else if (ev.type === "message" && ev.message) {
        if (ev.message.type === "image") await this.reviewShot(chat, from, st, lang, { line: ev.message.id });
        else if (ev.message.type === "text") await this.onText(chat, from, st, String(ev.message.text || "").trim(), lang);
      }
    } finally {
      await this.flush();
      if (LAST_LINE_ERR) { await this.s.put("diag:lineErr", LAST_LINE_ERR); LAST_LINE_ERR = null; }
    }
  }
  lineMsg(m) {
    const text = String(m.html ? String(m.text).replace(/<a [^>]*>(.*?)<\/a>/g, "$1").replace(/<[^>]+>/g, "") : m.text || "");
    const btns = (m.kb || []).flat();
    let msg;
    if (m.lineBody) msg = { type: "flex", altText: text.slice(0, 390) || "Salsa Mexicana", contents: { type: "bubble", body: { type: "box", layout: "vertical", spacing: "md", contents: m.lineBody } } };
    else if (!btns.length && !m.photo) msg = { type: "text", text: text.slice(0, 4900) };
    else {
      const b = { type: "bubble", body: { type: "box", layout: "vertical", contents: [{ type: "text", text: text.slice(0, 2000) || " ", wrap: true }] } };
      if (m.photo) b.hero = { type: "image", url: m.photo, size: "full", aspectRatio: "4:3", aspectMode: "cover" };
      if (btns.length) b.footer = { type: "box", layout: "vertical", spacing: "sm", contents: btns.slice(0, 10).map((x) => ({
        type: "button", height: "sm", style: x.p ? "primary" : "secondary", ...(x.p ? { color: "#FF6A00" } : {}),
        action: x.u ? { type: "uri", label: x.t.slice(0, 40), uri: x.u } : { type: "postback", label: x.t.slice(0, 40), data: x.d, displayText: x.t.slice(0, 300) },
      })) };
      msg = { type: "flex", altText: text.slice(0, 390) || "Salsa Mexicana", contents: b };
    }
    if (m.gk) {
      const t = T(m.gk);
      msg.quickReply = { items: [["w", t.waiterBtn], ["b", t.billBtn], ["m", t.menuBtn]].map(([d, l]) => ({ type: "action", action: { type: "postback", label: l.slice(0, 20), data: d, displayText: l } })) };
    }
    return msg;
  }
  linkUrl(code) {
    return { ig: IG, fb: FB, go: this.env.GOOGLE_REVIEW, ya: this.env.YANDEX_REVIEW }[code];
  }
  // create the 3 language rich menus once (LINE), returns { ru, en, th } ids or null
  async richMenus() {
    const key = "rm:" + RM_VER;
    const have = await this.s.get(key);
    if (have) return have;
    const fail = await this.s.get(key + ":fail");
    if (fail && Date.now() - fail < 10 * 6e4) return null;
    try {
      const ids = {};
      for (const lg of ["ru", "en", "th"]) {
        const t = T(lg);
        const W = [0, 833, 1666], w = [833, 833, 834];
        const cell = (i, action) => ({ bounds: { x: W[i], y: 0, width: w[i], height: 843 }, action });
        const pb = (d, label) => ({ type: "postback", data: d, label: label.slice(0, 20), displayText: label });
        // only working buttons; social / review links come in the "thank you" message
        const areas = [cell(0, pb("w", t.waiterBtn)), cell(1, pb("m", t.menuBtn)), cell(2, pb("b", t.billBtn))];
        const r = await lineApi(this.env, "/v2/bot/richmenu", { size: { width: 2500, height: 843 }, selected: true, name: "salsa-" + RM_VER + "-" + lg, chatBarText: { ru: "Кнопки", en: "Buttons", th: "ปุ่มลัด" }[lg], areas });
        if (!r.ok) throw new Error("create " + r.t);
        const id = JSON.parse(r.t).richMenuId;
        const img = await fetch((this.env.ASSET_BASE || "https://w81oiw810i.github.io/menu-photos/assets/") + "richmenu2_" + lg + ".jpg");
        if (!img.ok) throw new Error("image " + img.status);
        const up = await fetch((this.env.LINE_DATA_API || "https://api-data.line.me") + "/v2/bot/richmenu/" + id + "/content", {
          method: "POST", headers: { "Content-Type": "image/jpeg", Authorization: "Bearer " + this.env.LINE_TOKEN }, body: await img.arrayBuffer(),
        });
        if (!up.ok) throw new Error("upload " + up.status + " " + (await up.text()).slice(0, 200));
        ids[lg] = id;
      }
      await lineApi(this.env, "/v2/bot/user/all/richmenu/" + ids.en, {});
      await this.s.put(key, ids);
      // remove the previous version's menus
      const old = await this.s.get("rm:v1");
      if (old) {
        for (const id of Object.values(old)) await fetch((this.env.LINE_API || "https://api.line.me") + "/v2/bot/richmenu/" + id, { method: "DELETE", headers: { Authorization: "Bearer " + this.env.LINE_TOKEN } }).catch(() => {});
        await this.s.delete("rm:v1");
      }
      return ids;
    } catch (e) {
      console.log("richmenu", e && e.message);
      await this.s.put(key + ":fail", Date.now());
      return null;
    }
  }
  // show the rich menu in the guest's language; true if the guest has one
  async linkRichMenu(chat, lang) {
    if (!isLine(chat)) return false;
    const ids = await this.richMenus();
    if (!ids || !ids[lang]) return false;
    const st = (await this.s.get("u:" + chat)) || {};
    if (st.rm !== RM_VER + lang) {
      const r = await lineApi(this.env, "/v2/bot/user/" + String(chat).slice(2) + "/richmenu/" + ids[lang], {});
      if (r.ok) { st.rm = RM_VER + lang; await this.s.put("u:" + chat, st); }
    }
    return true;
  }

  async flush() {
    const c = this.ctx; this.ctx = null;
    if (!c || !c.msgs.length) return;
    const r = await lineApi(this.env, "/v2/bot/message/reply", { replyToken: c.token, messages: c.msgs.slice(0, 5) });
    const rest = r.ok ? c.msgs.slice(5) : c.msgs;
    for (let i = 0; i < rest.length; i += 5) await lineApi(this.env, "/v2/bot/message/push", { to: c.chat.slice(2), messages: rest.slice(i, i + 5) });
  }

  // "follow us" message SOCIAL_SEC after the staff reacted to the order (accepted or any quick reply), once per visit
  async planReview(guest) {
    const st = (await this.s.get("u:" + guest)) || {};
    const gap = Number(this.env.VISIT_GAP_MIN || 180) * 6e4;
    if (st.socialAt && Date.now() - st.socialAt > gap) { delete st.socialAsked; delete st.socialPlanned; delete st.socialAt; }
    if (st.socialPlanned || st.socialAsked) return;
    st.socialPlanned = 1; await this.s.put("u:" + guest, st);
    await this.addTask({ at: Date.now() + Number(this.env.SOCIAL_SEC || 10) * 1000, type: "social", chat: guest });
  }

  // send to the kitchen group and remember which guest the message is about (for staff replies)
  async km(guest, method, body) {
    const r = await tg(this.env, method, body);
    if (r && r.ok && r.result && r.result.message_id) await this.s.put("km:" + r.result.message_id, String(guest));
    return r;
  }

  async translate(text, to) {
    if (!this.env.ANTHROPIC_API_KEY) return text;
    try {
      const r = await fetch((this.env.ANTHROPIC_URL || "https://api.anthropic.com") + "/v1/messages", {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": this.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({
          model: this.env.AI_MODEL || "claude-haiku-5-5", max_tokens: 600,
          system: `You translate short chat messages between restaurant staff and a guest of Salsa Mexicana (Phuket). Translate the user's message into ${LANG_NAME[to] || "English"}. Keep the meaning, tone, emoji, numbers, prices and dish names. If it is already in ${LANG_NAME[to] || "English"}, return it unchanged. Output only the translation, nothing else.`,
          messages: [{ role: "user", content: text }],
        }),
      });
      const j = await r.json();
      const t = j && Array.isArray(j.content) && j.content.filter((c) => c.type === "text").map((c) => c.text).join("").trim();
      return t || text;
    } catch (e) { console.log("translate", e && e.stack); return text; }
  }

  // staff wrote a reply in the kitchen group -> guest gets it in their language
  async staffSay(m, guest, text) {
    const st = (await this.s.get("u:" + guest)) || {};
    const gl = st.lang || "en";
    const tr = await this.translate(text, gl);
    const head = { ru: "💬 Сообщение от Salsa Mexicana:", en: "💬 Message from Salsa Mexicana:", th: "💬 ข้อความจาก Salsa Mexicana:" }[gl] || "💬 Salsa Mexicana:";
    await this.out(guest, { text: head + "\n" + tr, gk: gl });
    st.staffAt = Date.now(); await this.s.put("u:" + guest, st);
    await this.km(guest, "sendMessage", { chat_id: m.chat.id, reply_to_message_id: m.message_id, text: "📨 ส่งแล้ว / Отправлено" + (tr !== text ? "\n" + tr : "") });
  }

  // menu link with the guest's table, so the menu does not ask for it again
  async menuUrl(chat) {
    const st = (await this.s.get("u:" + chat)) || {};
    const tbl = this.env.ASK_TABLE === "1" ? String(st.table || "").replace(/\D/g, "") : "";
    return this.env.MENU_URL + (tbl ? (this.env.MENU_URL.includes("?") ? "&" : "?") + "table=" + tbl : "");
  }

  // ---------- send to a guest (Telegram or LINE) ----------
  // m: { text, html, photo, kb: [[{t, d} | {t, u}]], gk: lang (guest buttons: waiter / bill / menu) }
  async out(chat, m) {
    if (isLine(chat)) {
      const msg = this.lineMsg(m);
      if (this.ctx && this.ctx.chat === chat) { this.ctx.msgs.push(msg); return { ok: true }; }
      return lineApi(this.env, "/v2/bot/message/push", { to: String(chat).slice(2), messages: [msg] });
    }
    const rows = (m.kb || []).map((r) => r.map((b) => (b.u ? { text: b.t, url: b.u } : { text: b.t, callback_data: b.d })));
    let markup = rows.length ? { inline_keyboard: rows } : null;
    if (m.gk && !rows.length) {
      // persistent keyboard under the input field: always in front of the guest
      const t = T(m.gk);
      markup = { is_persistent: true, resize_keyboard: true, keyboard: [
        [{ text: t.waiterBtn }, { text: t.billBtn }],
        [{ text: t.menuBtn }],
      ] };
    }
    const extra = { ...(markup ? { reply_markup: markup } : {}), ...(m.html ? { parse_mode: "HTML" } : {}) };
    if (m.photo) {
      const r = await tg(this.env, "sendPhoto", { chat_id: chat, photo: m.photo, caption: m.text, ...extra });
      if (r.ok) return r;
    }
    return tg(this.env, "sendMessage", { chat_id: chat, text: m.text, ...extra, ...(m.html ? { link_preview_options: { is_disabled: true } } : {}) });
  }

  // ---------- text from a guest (both channels) ----------
  async onText(chat, from, st, text, lang) {
    for (const [code, b] of Object.entries(LINKBTN)) {
      if (text === b.label) return this.out(chat, { text: b.open[st.lang || lang] || b.open.en, kb: [[{ t: b.btn, u: this.linkUrl(code), p: 1 }]] });
    }
    for (const lg of ["ru", "en", "th"]) {
      const t = T(lg);
      if (text === t.waiterBtn) return this.action(chat, from, "w");
      if (text === t.billBtn) return this.action(chat, from, "b");
      if (text === t.menuBtn) return this.action(chat, from, "m");
    }
    const om = text.match(/#([0-9a-f]{12})(?![0-9a-z])/i);
    if (om) return this.takeOrder(chat, from, om[1].toLowerCase());
    const wm = text.match(/#w(\d{0,4})(ru|en|th)?(?![0-9a-z])/i);
    if (wm) return this.callWaiter(chat, from, wm[1], wm[2] || lang);
    if (/^\/start/.test(text)) return this.out(chat, { text: T(lang).hello, kb: [[{ t: T(lang).menuBtn, u: await this.menuUrl(chat), p: 1 }]], gk: lang });
    if (/^\/reset/.test(text)) {
      const keep = { name: st.name, friend: st.friend };
      await this.s.put("u:" + chat, keep);
      return this.out(chat, { text: "🔄 Demo reset. Send a new order from the menu." });
    }
    if (text && !text.startsWith("/")) {
      // Cyrillic / Thai script switches the language; Latin text alone (often a dish name like "Patron silver") does not
      const det = /[\u0400-\u04FF]/.test(text) ? "ru" : /[\u0E00-\u0E7F]/.test(text) ? "th" : /[a-z]/i.test(text) && !st.lang ? "en" : null;
      if (det && det !== st.lang) { st.lang = det; await this.s.put("u:" + chat, st); }
    }
    if (text && !text.startsWith("/") && st.staffAt && Date.now() - st.staffAt < 15 * 6e4) {
      const k = await this.s.get("kitchen");
      if (k) {
        const th = await this.translate(text, "th");
        await this.km(chat, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `💬 ${this.env.ASK_TABLE === "1" && st.table ? "โต๊ะ " + esc(st.table) + " - " : ""}${this.who(from, chat)}:\n${esc(text)}${th !== text ? "\n🇹🇭 " + esc(th) : ""}\n\n↩️ ตอบกลับข้อความนี้เพื่อส่งถึงลูกค้า / Ответьте (Reply), чтобы написать гостю` });
        st.staffAt = Date.now(); await this.s.put("u:" + chat, st);
        // the staff already has the message; the AI still runs so that "one more tequila" gets the "Add to order" button
        if (this.env.ANTHROPIC_API_KEY) return this.ai(chat, from, st, text, st.lang || lang, true);
        return this.out(chat, { text: T(st.lang || lang).free, gk: st.lang || lang });
      }
    }
    if (text && !text.startsWith("/")) {
      if (this.env.ANTHROPIC_API_KEY) return this.ai(chat, from, st, text, st.lang || lang);
    }
    const lang2 = st.lang || lang;
    // free text without AI: forward to staff
    const k = await this.s.get("kitchen");
    if (k && text) {
      await this.km(chat, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `💬 ${this.env.ASK_TABLE === "1" && st.table ? "โต๊ะ " + esc(st.table) + " - " : ""}${this.who(from, chat)}:\n${esc(text)}` });
    }
    return this.out(chat, { text: T(lang2).free, gk: lang2 });
  }

  // ---------- AI ----------
  // staffMode: the guest is talking with the staff right now (message already forwarded) -
  // answer only when the guest wants to add something (or must pick which one), otherwise just "passed to the staff"
  async ai(chat, from, st, text, lang, staffMode = false) {
    if (!isLine(chat)) await tg(this.env, "sendChatAction", { chat_id: chat, action: "typing" });
    else await lineApi(this.env, "/v2/bot/chat/loading/start", { chatId: String(chat).slice(2), loadingSeconds: 20 });
    const sys = [
      { type: "text", text: `You are the friendly assistant of Salsa Mexicana, a Mexican & Thai restaurant in Patong, Phuket. You chat with a guest who is sitting at a table and orders through this ${isLine(chat) ? "LINE" : "Telegram"} bot.
Rules:
- Reply in the guest's language (${lang === "ru" ? "Russian" : lang === "th" ? "Thai" : "English"} unless the guest clearly writes in another language). Warm and short. No markdown (no *, #, **).
- Dish and drink names: always in the language of your reply, in "reply", "list" and "outro". Replying in Russian: copy the name from the Russian column; in Thai: from the Thai column (if it is empty, keep the English name); in English or any other language: from the English column. Example for "Orange Juice": Russian "Сок апельсиновый - 120 ฿", Thai "น้ำส้ม - 120 ฿". Translate variant names (Курица, Бокал...) into the reply language too; only "v" inside "add" stays exactly as in the menu. Do this even if earlier messages in this chat used names in another language.
- Formatting: whenever you mention 2 or more dishes, drinks or options, DO NOT list them inside "reply" (wrong: "e.g. Patron Silver 470 ฿, Kah Silver 500 ฿ or Cuervo Silver 440 ฿"). This applies to every dish and drink and to both LINE and Telegram, also inside a longer answer. Put a short intro in "reply", each option as a separate string in "list" (format "Name - price ฿", variants "Name - 120 / 190 ฿", max 8, pick the most relevant), and the closing question in "outro". A single item or a simple answer: only "reply", 1-2 sentences.
- Layout of "reply": if it is longer than 2 sentences, split it into short paragraphs of 1-2 sentences separated by an empty line (\n\n), one idea per paragraph (e.g. what you can help with / waiter and bill buttons / closing question). Never one long block of text.
- Emoji: at most 1-2 per message and only where they add meaning (e.g. 🌮 next to a dish). No emoji at the start of every paragraph, no decorative rows of emoji.
- Only talk about the restaurant, its menu, the order and the visit. Politely decline anything unrelated.
- Use ONLY dishes and prices from the MENU below. Never invent dishes, prices, ingredients you don't see, opening hours, discounts or promotions. Prices are in Thai baht (฿). Payment is to the waiter.
- If you don't know something (allergens beyond the description, hours, Wi-Fi, parking, booking, anything about staff), say you will ask the staff and put a short Thai note for them in "staff".
- Quantity: use what the guest said; if they did not say a number, it is 1. Never assume 2 or more (no "I'll add two shots").
- When the guest wants to order or add something, put it in "add" (menu index, variant name exactly as in the menu or null, quantity, optional note in Thai like "ไม่ใส่ผักชี") and in "reply" restate it with the price and ask to confirm with the button. Do not say it is already ordered.
- If the guest wants to add something but it has several kinds (e.g. "one more burrito", "tequila"), do not guess and do not pass it to the staff: set "order" true, list the kinds with prices and ask which one. Once the guest picks, put it in "add".
- If the guest asks about ONE specific dish or drink (e.g. "tequila Patron?", "do you have Margarita?"), answer briefly and offer it right away: put it in "add" with q 1 (the guest only gets an "Add to order" button, nothing is ordered without the tap). If there are several kinds (e.g. many tequilas), list them and ask which one; once the guest picks, put it in "add".
- You may suggest ONE fitting extra (e.g. a drink to spicy food) when natural, never pushy.
- If the guest asks for a waiter or the bill, tell them to press the button below.
RESTAURANT INFO (true facts you may use):
- Free ice cream for a review: after the food arrives, the guest leaves a review with a photo of the dish on Google Maps or Yandex Maps and shows it to the waiter; the waiter brings an ice cream. Explain this only if the guest asks; promise no other gifts or discounts.
- Menu prices do not include VAT: 7% VAT is added on top of the bill total.
- Specials: Frozen lime Margarita (with salted rim), Sizzling Fajitas (our Mexican bestseller), Tom Yum Goong (authentic Thai soup with shrimp).
${this.env.EXTRA_INFO ? "- " + this.env.EXTRA_INFO + "\n" : ""}${this.env.ASK_TABLE === "1" ? `- Guest table: ${st.table || "unknown"}. If they order and the table is unknown, ask for the table number and set "table" when they tell you.` : "- Never ask the guest for a table number; the waiter finds the guest by name."}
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
                list: { type: "array", items: { type: "string" }, description: "Options when 2+ items are mentioned, each 'Name - price ฿', Name in the language of the reply" },
                outro: { type: "string", description: "Short closing question, optional" },
                add: { type: "array", description: "Items the guest wants to add (empty if none)", items: { type: "object", properties: { i: { type: "integer" }, v: { type: ["string", "null"] }, q: { type: "integer" }, note: { type: "string" } }, required: ["i", "q"] } },
                order: { type: "boolean", description: "true if the guest wants to order or add something now, also when you still have to ask which one (e.g. 'one more burrito', 'tequila')" },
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
    const add0 = out && Array.isArray(out.add) ? out.add.length : 0;
    const wants = !!(out && (add0 || out.order));
    await this.s.put("diag:ai", { at: Date.now(), ch: isLine(chat) ? "line" : "tg", ok: !!(out && out.reply), add: add0, order: wants ? 1 : 0, staff: staffMode ? 1 : 0 });
    // while the guest talks with the staff: answer only orders (incl. "which burrito?"), the rest is for the staff
    if (staffMode && (!out || !out.reply || !wants)) return this.out(chat, { text: T(lang).free, gk: lang });
    if (!out || !out.reply) {
      const k = await this.s.get("kitchen");
      if (k) await this.km(chat, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `💬 ${this.env.ASK_TABLE === "1" && st.table ? "โต๊ะ " + esc(st.table) + " - " : ""}${this.who(from, chat)}:\n${esc(text)}` });
      return this.out(chat, { text: T(lang).free, gk: lang });
    }
    const rl = replyLang(`${out.reply} ${out.outro || ""}`, lang);
    out.reply = localNames(out.reply, rl);
    if (out.outro) out.outro = localNames(out.outro, rl);
    if (Array.isArray(out.list)) out.list = out.list.map((x) => localNames(String(x), rl));
    if (out.table && this.env.ASK_TABLE === "1") st.table = String(out.table).replace(/\D/g, "").slice(0, 4) || st.table;
    st.h = [...msgs, { role: "assistant", content: [out.reply, ...(Array.isArray(out.list) ? out.list.map((x) => "• " + x) : []), out.outro || ""].join("\n") }].slice(-12);
    const k = await this.s.get("kitchen");
    if (out.staff && k && !staffMode) await this.km(chat, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `❓ ${this.env.ASK_TABLE === "1" && st.table ? "โต๊ะ " + esc(st.table) + ": " : ""}${esc(out.staff)}\n💬 «${esc(text)}»\n👤 ${this.who(from, chat)}` });
    const add = (Array.isArray(out.add) ? out.add : []).map((a) => this.line(a)).filter(Boolean);
    let kb = null;
    if (add.length) {
      st.pend = add;
      const sum = add.reduce((x, a) => x + a.sum, 0);
      // short labels: two buttons share one row, a long one gets cut ("Добав...каз")
      const t = { ru: ["✅ Добавить", "✖️ Отмена"], en: ["✅ Add", "✖️ Cancel"], th: ["✅ เพิ่ม", "✖️ ยกเลิก"] }[lang] || ["✅ Add", "✖️ Cancel"];
      kb = [[{ t: `${t[0]} · ${sum} ฿`, d: "p:ok", p: 1 }, { t: t[1], d: "p:no" }]];
    }
    await this.s.put("u:" + chat, st);
    let list = (Array.isArray(out.list) ? out.list : []).map((x) => String(x).replace(/^[•*\-\s]+/, "").trim()).filter(Boolean).slice(0, 10);
    if (!list.length) { const sp = splitPrices(String(out.reply)); if (sp) { out.reply = sp.reply; list = sp.list; out.outro = [sp.outro, out.outro].filter(Boolean).join("\n\n"); } }
    const body = String(out.reply).trim() + (list.length ? "\n\n" + list.map((x) => "• " + x).join("\n") : "") + (out.outro ? "\n\n" + String(out.outro).trim() : "");
    return this.out(chat, kb ? { text: body.slice(0, 3800), kb } : { text: body.slice(0, 3800), gk: lang });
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
    if (isLine(chat)) return esc((from && from.first_name) || "Guest") + " (LINE)";
    const name = esc([from && from.first_name, from && from.last_name].filter(Boolean).join(" ") || "Guest");
    return `<a href="tg://user?id=${chat}">${name}</a>` + (from && from.username ? ` (@${esc(from.username)})` : "");
  }

  async takeOrder(chat, from, id) {
    const o = await this.s.get("o:" + id);
    if (!o) {
      const st0 = (await this.s.get("u:" + chat)) || {};
      const lc = from && from.language_code;
      return this.out(chat, { text: T(st0.lang || (lc === "ru" || lc === "th" ? lc : "en")).notFound });
    }
    if (o.taken) return; // repeated /start
    o.taken = chat; await this.s.put("o:" + id, o);
    const lang = o.lang;
    const st = (await this.s.get("u:" + chat)) || {};
    // new visit -> allow dessert / review again
    if (!st.visitAt || Date.now() - st.visitAt > Number(this.env.VISIT_GAP_MIN || 180) * 6e4) {
      st.visitAt = Date.now(); delete st.dessertPlanned; delete st.dessertAsked; delete st.reviewAsked; delete st.giftDone; delete st.socialAsked; delete st.socialPlanned;
    }
    st.lang = lang; st.table = this.env.ASK_TABLE === "1" ? o.table : ""; st.orders = (st.orders || 0) + 1; delete st.reviewPlanned;
    await this.s.put("u:" + chat, st);

    const t = T(lang);
    if (isLine(chat)) this.rm = await this.linkRichMenu(chat, lang);
    await this.out(chat, { text: (o.guest ? o.guest + "\n\n" : "") + t.accepted, gk: lang });
    if (isLine(chat) && !st.friend && this.env.LINE_ID) {
      // profile API answers only for friends: if it works, the guest is already a friend
      const p = await lineGet(this.env, "/v2/bot/profile/" + String(chat).slice(2));
      if (p && p.userId) { st.friend = 1; await this.s.put("u:" + chat, st); }
      else await this.out(chat, { text: t.friendQ, kb: [[{ t: t.addFriend, u: `https://line.me/R/ti/p/${encodeURIComponent(this.env.LINE_ID)}`, p: 1 }]] });
    }

    const k = await this.s.get("kitchen");
    if (k) {
      await this.km(chat, "sendMessage", {
        chat_id: k, parse_mode: "HTML",
        text: `🆕 ${esc(o.th)}\n\n👤 ${this.who(from, chat)}`,
        reply_markup: { inline_keyboard: [[{ text: "✅ รับออเดอร์ / Принято", callback_data: "a:" + chat }], ...qkb(chat)] },
      });
    }
    const now = Date.now();
    if (this.env.UPSELL === "1" && !st.dessertPlanned) {
      st.dessertPlanned = 1; await this.s.put("u:" + chat, st);
      await this.addTask({ at: now + Number(this.env.DESSERT_MIN || 25) * 6e4, type: "dessert", chat });
    }
    // review request: REVIEW_SEC after the kitchen presses "accepted"; without a kitchen group - REVIEW_MIN after the order
    if (!k) await this.planReview(chat);
  }

  async callWaiter(chat, from, table, lang) {
    const st = (await this.s.get("u:" + chat)) || {};
    st.lang = lang; st.table = this.env.ASK_TABLE === "1" ? table : ""; table = st.table; await this.s.put("u:" + chat, st);
    const k = await this.s.get("kitchen");
    if (k) await this.km(chat, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `🙋 ${table ? "โต๊ะ " + esc(table) + ": " : ""}เรียกพนักงาน\n👤 ${this.who(from, chat)}`, reply_markup: { inline_keyboard: [qkb(chat)[1]] } });
    // with a kitchen group the guest hears "on the way" only after the staff presses the button
    return this.out(chat, { text: k ? T(lang).waiterSent : T(lang).waiterOk, gk: lang });
  }

  async askSocial(chat) {
    const st = (await this.s.get("u:" + chat)) || {};
    if (st.socialAsked) return;
    st.socialAsked = 1; st.socialAt = Date.now(); await this.s.put("u:" + chat, st);
    const lang = st.lang || "en";
    const soc = SOCIAL[lang] || SOCIAL.en;
    if (Array.isArray(soc)) {
      // Telegram: words are links (HTML); LINE: same text with a button in place of each link line
      const parts = soc.map((x) => (typeof x === "string" ? x : { ...x, href: this.linkUrl(x.u) })).filter((x) => typeof x === "string" || x.href);
      let html = "", prevLink = false;
      for (const x of parts) {
        const link = typeof x !== "string";
        if (html) html += link && (prevLink || html.endsWith(":")) ? "\n" : "\n\n";
        html += link ? `<a href="${esc(x.href)}">${esc(x.l)}</a>` : esc(x);
        prevLink = link;
      }
      const lineBody = parts.map((x) => (typeof x === "string"
        ? { type: "text", text: x, wrap: true }
        : BTN_COLOR[x.u]
          ? { type: "button", height: "sm", style: "primary", color: BTN_COLOR[x.u], action: { type: "uri", label: (x.b || x.l).slice(0, 40), uri: x.href } }
          : { type: "button", height: "sm", style: "secondary", action: { type: "uri", label: (x.b || x.l).slice(0, 40), uri: x.href } }));
      return this.out(chat, { text: html, html: true, gk: lang, lineBody });
    }
    const text = soc;
    const kb = [[{ t: "📸 Instagram", u: IG, p: 1 }], [{ t: "👍 Facebook", u: FB }], [{ t: "⭐ Google Maps", u: this.env.GOOGLE_REVIEW }]];
    if (lang === "ru" && this.env.YANDEX_REVIEW) kb.push([{ t: "⭐ Яндекс Карты", u: this.env.YANDEX_REVIEW }]);
    return this.out(chat, { text, kb, gk: lang });
  }

  async reviewShot(chat, from, st, lang, src) {
    const t = T(lang), k = await this.s.get("kitchen");
    const tbl = this.env.ASK_TABLE === "1" && st.table ? `โต๊ะ ${esc(st.table)}: ` : "";
    const cap = `📸 ${tbl}รูปจากลูกค้า\n👤 ${this.who(from, chat)}`;
    if (k && src.tg) await this.km(chat, "sendPhoto", { chat_id: k, photo: src.tg, parse_mode: "HTML", caption: cap });
    if (k && src.line) {
      let sent = false;
      try {
        const r = await fetch((this.env.LINE_DATA_API || "https://api-data.line.me") + "/v2/bot/message/" + src.line + "/content", { headers: { Authorization: "Bearer " + this.env.LINE_TOKEN } });
        if (r.ok) {
          const fd = new FormData();
          fd.append("chat_id", String(k)); fd.append("parse_mode", "HTML"); fd.append("caption", cap);
          fd.append("photo", new Blob([await r.arrayBuffer()], { type: r.headers.get("content-type") || "image/jpeg" }), "review.jpg");
          const tr = await fetch(`${this.env.TG_API || "https://api.telegram.org"}/bot${this.env.BOT_TOKEN}/sendPhoto`, { method: "POST", body: fd });
          sent = tr.ok;
          if (tr.ok) { const j = await tr.json().catch(() => null); if (j && j.result) await this.s.put("km:" + j.result.message_id, String(chat)); }
        }
      } catch (e) { console.log("line image", e && e.stack); }
      if (!sent) await this.km(chat, "sendMessage", { chat_id: k, parse_mode: "HTML", text: cap + "\n(รูปโหลดไม่สำเร็จ / image not loaded)" });
    }
    return this.out(chat, { text: t.free, gk: lang });
  }


  async offerDessert(chat) {
    if (isLine(chat)) return;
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
    const pic = (this.env.IMG_BASE || "") + "dessert_icecream.jpg";
    return this.out(chat, { text: t.reviewQ, photo: pic, kb: [row.map((b, i) => ({ t: b.text, u: b.url, p: i === 0 }))] });
  }

  async callback(q) {
    const data = q.data || "", msg = q.message, from = q.from;
    await tg(this.env, "answerCallbackQuery", { callback_query_id: q.id });
    if (!msg) return;

    // kitchen pressed "accepted"
    if (data.startsWith("a:")) {
      const guest = data.slice(2);
      const by = esc([from.first_name, from.last_name].filter(Boolean).join(" "));
      await tg(this.env, "editMessageReplyMarkup", { chat_id: msg.chat.id, message_id: msg.message_id, reply_markup: { inline_keyboard: [[{ text: `✅ รับแล้ว - ${by}`, callback_data: "x" }], ...qkb(guest)] } });
      const st = (await this.s.get("u:" + guest)) || {};
      await this.out(guest, { text: T(st.lang).kitchenOk, gk: st.lang || "en" });
      await this.planReview(guest);
      return;
    }
    if (data === "x") return;
    if (data.startsWith("q:")) {
      const code = data[2], guest = data.slice(4), ph = QUICK[code];
      if (!ph) return;
      const st = (await this.s.get("u:" + guest)) || {};
      const gl = st.lang || "en";
      await this.out(guest, { text: gl === "th" ? QUICK_TH[code] : ph[gl] || ph.en, gk: gl });
      st.staffAt = Date.now(); await this.s.put("u:" + guest, st);
      const by = esc([from.first_name, from.last_name].filter(Boolean).join(" "));
      // a quick reply on an order that was not accepted yet counts as "accepted"
      const kb = (msg.reply_markup && msg.reply_markup.inline_keyboard) || [];
      if (kb.length && kb[0][0] && String(kb[0][0].callback_data || "").startsWith("a:")) {
        await tg(this.env, "editMessageReplyMarkup", { chat_id: msg.chat.id, message_id: msg.message_id, reply_markup: { inline_keyboard: [[{ text: `✅ รับแล้ว - ${by}`, callback_data: "x" }], ...qkb(guest)] } });
      }
      await this.planReview(guest);
      await this.km(guest, "sendMessage", { chat_id: msg.chat.id, reply_to_message_id: msg.message_id, text: `📨 ส่งแล้ว / Отправлено: ${ph.th} - ${by}` });
      return;
    }
    if (/^(p:|f:|d:)/.test(data)) await tg(this.env, "editMessageReplyMarkup", { chat_id: msg.chat.id, message_id: msg.message_id, reply_markup: { inline_keyboard: [] } });
    return this.action(msg.chat.id, from, data);
  }

  // ---------- guest button actions (both channels) ----------
  async action(chat, from, data) {
    const st = (await this.s.get("u:" + chat)) || {};
    const lang = st.lang || "en", t = T(lang);
    const k = await this.s.get("kitchen");
    const tbl = this.env.ASK_TABLE === "1" && st.table ? `โต๊ะ ${esc(st.table)}: ` : "";

    if (data === "w" || data === "b") {
      if (k) await this.km(chat, "sendMessage", { chat_id: k, parse_mode: "HTML", text: (data === "w" ? `🙋 ${tbl}เรียกพนักงาน` : `🧾 ${tbl}ขอเช็คบิล`) + `\n👤 ${this.who(from, chat)}`, reply_markup: { inline_keyboard: [data === "w" ? qkb(chat)[1] : billKb(chat)] } });
      // with a kitchen group the guest hears "on the way" only after the staff presses the button
      await this.out(chat, { text: data === "w" ? (k ? t.waiterSent : t.waiterOk) : (k ? t.billSent : t.billOk), gk: lang });
      return;
    }
    if (data === "m") return this.out(chat, { text: T(lang).hello, kb: [[{ t: T(lang).menuBtn, u: await this.menuUrl(chat), p: 1 }]] });
    if (data.startsWith("p:")) {
      const pend = st.pend; delete st.pend; await this.s.put("u:" + chat, st);
      const okT = { ru: ["✅ Добавлено, передал на кухню!", "Хорошо, отменил."], en: ["✅ Added and sent to the kitchen!", "OK, cancelled."], th: ["✅ เพิ่มแล้ว ส่งเข้าครัวแล้วค่ะ", "ยกเลิกแล้วค่ะ"] }[lang] || ["✅ Added!", "OK, cancelled."];
      if (data !== "p:ok" || !pend || !pend.length) return this.out(chat, { text: okT[1], gk: lang });
      const lines = pend.map((a, n) => `${n + 1}. ${esc(a.e)}${a.v ? " (" + esc(a.v) + ")" : ""}\nx ${a.q} = ${a.sum} ฿${a.note ? "\n⚠️ " + esc(a.note) : ""}`);
      const sum = pend.reduce((x, a) => x + a.sum, 0);
      if (k) await this.km(chat, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `➕ ${tbl}เพิ่มออเดอร์\n${lines.join("\n\n")}\n\nรวม: ${sum} ฿\nVAT 7%: +${Math.round(sum * 0.07)} ฿\nยอดชำระ: ${sum + Math.round(sum * 0.07)} ฿\n👤 ${this.who(from, chat)}`, reply_markup: { inline_keyboard: [[{ text: "✅ รับออเดอร์ / Принято", callback_data: "a:" + chat }], ...qkb(chat)] } });
      return this.out(chat, { text: okT[0], gk: lang });
    }
    if (data.startsWith("f:")) {
      const i = Number(data.slice(2)) || 0;
      if (k) await this.km(chat, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `🍨 ${tbl}ไอศกรีมฟรี (รีวิว) - ${FLAV_TH[i]}\n👤 ${this.who(from, chat)}` });
      return this.out(chat, { text: t.giftOk(t.flavors[i]), gk: lang });
    }
    if (data.startsWith("d:")) {
      const d = DESSERTS.find((x) => "d:" + x.id === data);
      if (!d) return this.out(chat, { text: t.dessertNo, gk: lang });
      if (k) await this.km(chat, "sendMessage", { chat_id: k, parse_mode: "HTML", text: `🍨 ${tbl}เพิ่ม ${esc(d.th)} x 1${d.p ? ` = ${d.p} ฿` : ""}\n👤 ${this.who(from, chat)}` });
      await this.out(chat, { text: t.dessertOk(d[lang]), gk: lang });
    }
  }
}
