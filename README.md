<header>

<div align="center">
<img src="docs/assets/logo.svg" alt="logo" height="90" align="center">
<h1 align="center">khagram.js</h1>

<p>Custom Telegram Bot API framework for Node.js by <strong>@topsKHA</strong></p>

<a href="https://core.telegram.org/bots/api">
	<img src="https://img.shields.io/badge/Bot%20API-v7.1-f36caf.svg?style=flat-square" alt="Bot API Version" />
</a>
<a href="https://github.com/khaimup69-commits/khagram">
	<img src="https://img.shields.io/github/languages/top/khaimup69-commits/khagram?style=flat-square&logo=github" alt="GitHub top language" />
</a>
</div>

</header>

## Introduction

Bots are special [Telegram](https://telegram.org) accounts designed to handle messages automatically. Users can interact with bots by sending them command messages in private or group chats. These accounts serve as an interface for code running somewhere on your server.

**Khagram** (`@topsKHA/khagram`) is a custom Telegram Bot framework based on Telegraf, modified and maintained by **@topsKHA** for building Node.js bots cleanly with built-in helpers and zero extra setup.

### Features

- Full [Telegram Bot API 7.1](https://core.telegram.org/bots/api) support
- Auto **Cyan ASCII Art** banner on startup (anti-spam via `globalThis`)
- Built-in **Logger** berwarna di terminal (`logger`)
- Built-in **Anti-Spam / Rate Limiter** (`rateLimit`)
- Built-in **Owner Guard** (`onlyOwner`)
- Built-in **Rich Card Builder** (`sendCard`) dengan tombol inline
- Built-in **HTML Table Converter** (`sendRich`) — otomatis ubah `<table>`, `<tr>`, `<td>` jadi tabel rapi di Telegram
- Excellent TypeScript typings
- Lightweight & fast
- `http/https/fastify/Connect.js/express.js` compatible webhooks
- Ready for VPS & PM2 deployment

---

### Installation

```bash
npm install github:khaimup69-commits/khagram
```

Atau tambahkan di `package.json`:
```json
{
  "dependencies": {
    "@topsKHA/khagram": "github:khaimup69-commits/khagram"
  }
}
```

---

## Panduan Lengkap & Contoh Fitur

### 1. Basic Bot (Paling Dasar)

```js
const { khagram } = require('@topsKHA/khagram')
const { message } = require('@topsKHA/khagram/filters')

const bot = new khagram('TOKEN_BOT_KAMU')

bot.start((ctx) => ctx.reply('Welcome! Powered by Khagram.'))
bot.help((ctx) => ctx.reply('Send me a sticker'))
bot.on(message('sticker'), (ctx) => ctx.reply('👍'))
bot.hears('hi', (ctx) => ctx.reply('Hey there'))

bot.launch()

process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))
```

### 2. Logger Berwarna & Anti-Spam (`logger` & `rateLimit`)

```js
const { khagram, logger, rateLimit } = require('@topsKHA/khagram')

const bot = new khagram('TOKEN_BOT_KAMU')

bot.use(logger())
bot.use(rateLimit({ max: 5, windowMs: 3000, message: 'Sabar bre, jangan spam!' }))

bot.start((ctx) => ctx.reply('Halo! Log dan anti-spam sudah aktif.'))
bot.launch()
```

### 3. Command Khusus Owner (`onlyOwner`)

```js
const { khagram, onlyOwner } = require('@topsKHA/khagram')

const bot = new khagram('TOKEN_BOT_KAMU')

bot.command('admin', onlyOwner(['123456789']), (ctx) => {
  ctx.reply('Halo Owner! Command khusus ini berhasil diakses.')
})

bot.launch()
```

### 4. Rich Card + Tombol Inline (`sendCard`)

```js
const { khagram, sendCard } = require('@topsKHA/khagram')

const bot = new khagram('TOKEN_BOT_KAMU')

bot.start((ctx) => {
  return sendCard(ctx, {
    title: 'Khagram Bot Online',
    body: 'Semua fitur bawaan @topsKHA/khagram sudah aktif.',
    footer: 'Powered by @topsKHA/khagram',
    buttons: [
      [
        { text: 'Cek Status', data: 'cek_status' },
        { text: 'GitHub Repo', url: '[https://github.com/khaimup69-commits/khagram](https://github.com/khaimup69-commits/khagram)' }
      ]
    ]
  })
})

bot.action('cek_status', (ctx) => {
  ctx.answerCbQuery('Bot aktif!')
  ctx.reply('<b>Server Normal</b>', { parse_mode: 'HTML' })
})

bot.launch()
```

### 5. Rich HTML Table (`sendRich`)

Otomatis mengubah tag `<table>`, `<tr>`, `<th>`, `<td>` menjadi tampilan tabel monospace yang rapi dan bebas error di Telegram:

```js
const { khagram, sendRich, Markup } = require('@topsKHA/khagram')

const bot = new khagram('TOKEN_BOT_KAMU')

bot.command('harga', (ctx) => {
  return sendRich(
    ctx,
    `<b>Daftar Harga</b>\n` +
    `<table>` +
      `<tr><th>Item</th><th>Harga</th></tr>` +
      `<tr><td>Akun 1</td><td>Rp15.000</td></tr>` +
      `<tr><td>Akun 2</td><td>Rp25.000</td></tr>` +
    `</table>\n` +
    `<blockquote>Powered by @topsKHA/khagram</blockquote>`,
    Markup.inlineKeyboard([
      [Markup.button.callback('Order Sekarang', 'order')]
    ])
  )
})

bot.launch()
```

### 6. Template Bot Lengkap (Semua Fitur Jadi Satu)

Simpan sebagai `index.js`:

```js
const {
  khagram,
  Markup,
  logger,
  rateLimit,
  onlyOwner,
  sendCard,
  sendRich
} = require('@topsKHA/khagram')

const bot = new khagram('TOKEN_BOT_KAMU')

bot.use(logger())
bot.use(rateLimit({ max: 5, windowMs: 3000, message: 'Jangan spam!' }))

bot.start((ctx) => {
  return sendCard(ctx, {
    title: 'Khagram Bot Ready',
    body: 'Pilih menu di bawah untuk mencoba semua fitur.',
    footer: 'Powered by @topsKHA/khagram',
    buttons: [
      [
        { text: 'Cek Harga', data: 'lihat_harga' },
        { text: 'Cek Status', data: 'cek_status' }
      ],
      [
        { text: 'GitHub Repo', url: '[https://github.com/khaimup69-commits/khagram](https://github.com/khaimup69-commits/khagram)' }
      ]
    ]
  })
})

bot.action('lihat_harga', (ctx) => {
  ctx.answerCbQuery()
  return sendRich(
    ctx,
    `<b>Daftar Harga</b>\n` +
    `<table>` +
      `<tr><th>Item</th><th>Harga</th></tr>` +
      `<tr><td>Akun 1</td><td>Rp15.000</td></tr>` +
      `<tr><td>Akun 2</td><td>Rp25.000</td></tr>` +
    `</table>`,
    Markup.inlineKeyboard([
      [Markup.button.callback('Order Sekarang', 'order')]
    ])
  )
})

bot.action('cek_status', (ctx) => {
  ctx.answerCbQuery('Bot aktif!')
  return ctx.reply('<b>Status:</b> <code>Online</code>', { parse_mode: 'HTML' })
})

bot.command('admin', onlyOwner(['123456789']), (ctx) => {
  return ctx.reply('Halo Owner!')
})

bot.launch()

process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))
```

---

## Getting started

### Telegram token

To use the [Telegram Bot API](https://core.telegram.org/bots/api), you first have to [get a bot account](https://core.telegram.org/bots) by [chatting with BotFather](https://core.telegram.org/bots#6-botfather).

BotFather will give you a _token_, something like `123456789:AbCdefGhIJKlmNoPQRsTUVwxyZ`.

### `khagram` class

`khagram` instance represents your bot. It's responsible for obtaining updates and passing them to your handlers.

### `Context` class

`ctx` you can see in every example is a `Context` instance. `khagram` creates one for each incoming update and passes it to your middleware.

## Production

### Webhooks

```ts
import { khagram } from '@topsKHA/khagram'
import { message } from '@topsKHA/khagram/filters'

const bot = new khagram(token)

bot.on(message('text'), (ctx) => ctx.reply('Hello'))

bot.launch({
  webhook: {
    domain: webhookDomain,
    port: port,
    path: webhookPath,
    secretToken: randomAlphaNumericString,
  },
})
```

### Run dengan PM2 (VPS)

```bash
npm install
pm2 start index.js --name "bot-khagram"
pm2 logs bot-khagram
```

### Error handling

If middleware throws an error or times out, `khagram` calls `bot.handleError`. You can overwrite it using `bot.catch` if you need to.

## Credits

- Modified & maintained by **@topsKHA**
- Based on [`telegraf/telegraf`](https://github.com/telegraf/telegraf)
