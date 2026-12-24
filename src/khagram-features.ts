import * as fs from 'fs'
import * as path from 'path'
import { Context } from './context'
import { MiddlewareFn } from './middleware'
import { inlineKeyboard, button } from './markup'

export interface RateLimitOptions {
  max?: number
  windowMs?: number
  message?: string
}

export interface CardButton {
  text: string
  data?: string
  url?: string
}

export interface CardOptions {
  title: string
  body: string
  footer?: string
  buttons?: CardButton[][]
}

export function logger(): MiddlewareFn<Context> {
  return async (ctx, next) => {
    const start = Date.now()
    const user = ctx.from ? `${ctx.from.first_name} (${ctx.from.id})` : 'Unknown'
    const text =
      (ctx.message && 'text' in ctx.message && ctx.message.text) ||
      (ctx.callbackQuery && 'data' in ctx.callbackQuery && `[BTN] ${ctx.callbackQuery.data}`) ||
      ctx.updateType

    await next()

    const ms = Date.now() - start
    const time = new Date().toLocaleTimeString('id-ID', { hour12: false })
    console.log(
      `\x1b[36m[${time}]\x1b[0m \x1b[32m${text}\x1b[0m | \x1b[33m${user}\x1b[0m | ${ms}ms`
    )
  }
}

export function rateLimit(options: RateLimitOptions = {}): MiddlewareFn<Context> {
  const max = options.max ?? 5
  const windowMs = options.windowMs ?? 3000
  const message = options.message ?? 'Sabar bre, jangan spam command!'
  const hits = new Map<number, { count: number; resetAt: number }>()

  return async (ctx, next) => {
    const id = ctx.from?.id
    if (!id) return next()

    const now = Date.now()
    const record = hits.get(id)

    if (!record || now > record.resetAt) {
      hits.set(id, { count: 1, resetAt: now + windowMs })
      return next()
    }

    if (record.count >= max) {
      if (ctx.callbackQuery) {
        await ctx.answerCbQuery(message, { show_alert: true }).catch(() => {})
      } else {
        await ctx.reply(message).catch(() => {})
      }
      return
    }

    record.count += 1
    return next()
  }
}

export function onlyOwner(
  ownerIds: (number | string)[],
  rejectMessage = 'Command ini khusus owner!'
): MiddlewareFn<Context> {
  const allowed = new Set(ownerIds.map(String))
  return async (ctx, next) => {
    const id = ctx.from?.id ? String(ctx.from.id) : ''
    if (!allowed.has(id)) {
      return ctx.reply(rejectMessage).catch(() => {})
    }
    return next()
  }
}

export function sendCard(ctx: Context, options: CardOptions) {
  let html = `<b>${options.title}</b>\n\n${options.body}`
  if (options.footer) {
    html += `\n\n<blockquote>${options.footer}</blockquote>`
  }

  const keyboard = options.buttons
    ? inlineKeyboard(
        options.buttons.map((row) =>
          row.map((btn) =>
            btn.url ? button.url(btn.text, btn.url) : button.callback(btn.text, btn.data || btn.text)
          )
        )
      )
    : undefined

  return ctx.reply(html, {
    parse_mode: 'HTML',
    ...(keyboard || {})
  })
}

export interface PluginLoadOptions {
  dir?: string
  silent?: boolean
}

export function safeHandler(
  name: string,
  handler: (ctx: Context, next: () => Promise<void>) => any
): MiddlewareFn<Context> {
  return async (ctx, next) => {
    try {
      await handler(ctx, next)
    } catch (err: any) {
      const msg = err?.message || String(err)
      console.error(`\x1b[31m[PLUGIN ERROR: ${name}]\x1b[0m ${msg}`)
    }
  }
}

export function loadPlugins(bot: any, options: PluginLoadOptions = {}) {
  const pluginsDir = path.resolve(process.cwd(), options.dir || 'plugins')

  if (!fs.existsSync(pluginsDir)) {
    fs.mkdirSync(pluginsDir, { recursive: true })
    if (!options.silent) {
      console.log(`\x1b[33m[KHAGRAM]\x1b[0m Folder plugins dibuat: ${pluginsDir}`)
    }
    return []
  }

  const files = fs
    .readdirSync(pluginsDir)
    .filter((f) => f.endsWith('.js') && !f.startsWith('_'))

  const loaded: string[] = []

  for (const file of files) {
    const fullPath = path.join(pluginsDir, file)
    try {
      delete require.cache[require.resolve(fullPath)]
      const plugin = require(fullPath)

      if (typeof plugin === 'function') {
        plugin(bot)
        loaded.push(file)
      } else if (plugin && typeof plugin.register === 'function') {
        plugin.register(bot)
        loaded.push(file)
      } else if (plugin && plugin.command && typeof plugin.handler === 'function') {
        bot.command(plugin.command, safeHandler(file, plugin.handler))
        loaded.push(file)
      }

      if (!options.silent) {
        console.log(`\x1b[36m[PLUGIN]\x1b[0m Loaded: \x1b[32m${file}\x1b[0m`)
      }
    } catch (err: any) {
      console.error(`\x1b[31m[PLUGIN FAIL]\x1b[0m ${file}: ${err?.message || err}`)
    }
  }

  return loaded
}
