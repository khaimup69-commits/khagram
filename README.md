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

**Khagram** (`@topsKHA/khagram`) is a custom Telegram Bot framework based on Telegraf, modified and maintained by **@topsKHA** for building Node.js bots cleanly without relying on external default wrappers.

### Features

- Full [Telegram Bot API 7.1](https://core.telegram.org/bots/api) support
- Excellent TypeScript typings
- Lightweight & fast
- `http/https/fastify/Connect.js/express.js` compatible webhooks
- Ready for VPS & PM2 deployment

### Installation

```shellscript
$ npm install github:khaimup69-commits/khagram
```

### Example

```js
const { khagram } = require('@topsKHA/khagram')
const { message } = require('@topsKHA/khagram/filters')

const bot = new khagram(process.env.BOT_TOKEN)
bot.start((ctx) => ctx.reply('Welcome! Powered by Khagram.'))
bot.help((ctx) => ctx.reply('Send me a sticker'))
bot.on(message('sticker'), (ctx) => ctx.reply('👍'))
bot.hears('hi', (ctx) => ctx.reply('Hey there'))
bot.launch()

// Enable graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))
```

```js
const { khagram } = require('@topsKHA/khagram')

const bot = new khagram(process.env.BOT_TOKEN)
bot.command('oldschool', (ctx) => ctx.reply('Hello'))
bot.command('hipster', khagram.reply('λ'))
bot.launch()

// Enable graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))
```

## Getting started

### Telegram token

To use the [Telegram Bot API](https://core.telegram.org/bots/api), you first have to [get a bot account](https://core.telegram.org/bots) by [chatting with BotFather](https://core.telegram.org/bots#6-botfather).

BotFather will give you a _token_, something like `123456789:AbCdefGhIJKlmNoPQRsTUVwxyZ`.

### `khagram` class

`khagram` instance represents your bot. It's responsible for obtaining updates and passing them to your handlers.

### `Context` class

`ctx` you can see in every example is a `Context` instance. `khagram` creates one for each incoming update and passes it to your middleware. It contains the `update`, `botInfo`, and `telegram` for making arbitrary Bot API requests, as well as shorthand methods and getters.

#### Shorthand methods

```js
import { khagram } from '@topsKHA/khagram'
import { message } from '@topsKHA/khagram/filters'

const bot = new khagram(process.env.BOT_TOKEN)

bot.command('quit', async (ctx) => {
  await ctx.telegram.leaveChat(ctx.message.chat.id)
  await ctx.leaveChat()
})

bot.on(message('text'), async (ctx) => {
  await ctx.telegram.sendMessage(ctx.message.chat.id, `Hello ${ctx.state.role}`)
  await ctx.reply(`Hello ${ctx.state.role}`)
})

bot.on('callback_query', async (ctx) => {
  await ctx.telegram.answerCbQuery(ctx.callbackQuery.id)
  await ctx.answerCbQuery()
})

bot.on('inline_query', async (ctx) => {
  const result = []
  await ctx.telegram.answerInlineQuery(ctx.inlineQuery.id, result)
  await ctx.answerInlineQuery(result)
})

bot.launch()

process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))
```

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

### Error handling

If middleware throws an error or times out, `khagram` calls `bot.handleError`. You can overwrite it using `bot.catch` if you need to.

ℹ️ In production, `systemd` or [`pm2`](https://www.npmjs.com/package/pm2) can restart your bot if it exits for any reason.

## Credits

- Modified & maintained by **@topsKHA**
- Based on [`telegraf/telegraf`](https://github.com/telegraf/telegraf)
