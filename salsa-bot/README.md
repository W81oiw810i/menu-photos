# Salsa Mexicana - Telegram order bot (demo)

Cloudflare Worker + Durable Object (SQLite). Secret: `BOT_TOKEN` (set in Cloudflare dashboard).
After deploy open `https://<worker>.workers.dev/setup` once to register the Telegram webhook.
In the kitchen Telegram group: add the bot and send `/kitchen`.

## LINE (optional)

The same worker also serves a LINE Official Account.

1. LINE Official Account Manager -> create the account -> Settings -> Messaging API -> Enable.
2. LINE Developers Console -> the channel -> Messaging API tab -> issue a **Channel access token (long-lived)**.
   Basic settings tab -> **Channel secret**.
3. Cloudflare -> Workers -> salsa-bot -> Settings -> Variables and Secrets, add two **Secrets**:
   `LINE_TOKEN` (channel access token) and `LINE_SECRET` (channel secret).
4. Put the account's LINE ID (with @) into `LINE_ID` in `wrangler.toml` and push.
5. LINE Developers -> Messaging API -> Webhook URL: `https://salsa-bot.<account>.workers.dev/line` -> Verify -> turn on **Use webhook**.
6. LINE Official Account Manager -> Response settings: turn **off** auto-response and greeting message (the bot answers itself).

Guests send the order code `#<id>` from the menu (line.me/R/oaMessage link). The kitchen stays in the Telegram group.
Timings: review request `REVIEW_SEC` after the kitchen presses "accepted", social links `SOCIAL_SEC` after the review screenshot.
LINE counts push messages (kitchen accepted, review request, social links) against the monthly plan quota; replies are free.

## Staff -> guest messages

- Every kitchen-group message about a guest (order, waiter, bill, screenshot, question) is linked to that guest.
- Quick buttons under orders and waiter calls: "15 min", "Not available", "Coming to the table" - the guest gets a ready phrase in their language.
- Staff can **Reply** to any of these messages with free text (Thai is fine): the bot translates it to the guest's language (AI) and sends it to Telegram/LINE.
- For 15 minutes after a staff message the guest's answers go to the kitchen group (with a Thai translation) instead of the AI.
