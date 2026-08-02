import {
  translateMessage,
  type MessageKey,
  type TranslatorOptions
} from '@medica/contracts';
import { Hono } from 'hono';

type Env = {
  Bindings: {
	TELEGRAM_BOT_TOKEN: string;
	BACKEND_API_BASE_URL: string;
  };
};

const app = new Hono<Env>();

function reportMissingLocalizationKey(key: MessageKey): void {
  console.warn('Missing localization key:', key);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function getBotMessage(
  key: MessageKey,
  requestedLocale: unknown,
  onMissingKey: TranslatorOptions['onMissingKey'] = reportMissingLocalizationKey
): string {
  return translateMessage(requestedLocale, key, { onMissingKey });
}

export function getTelegramLanguageCode(payload: unknown): unknown {
  if (!isRecord(payload)) {
    return undefined;
  }

  const updateKeys = [
    'message',
    'edited_message',
    'channel_post',
    'edited_channel_post',
    'callback_query',
    'inline_query',
    'chosen_inline_result',
    'shipping_query',
    'pre_checkout_query',
    'poll_answer',
    'my_chat_member',
    'chat_member',
    'chat_join_request'
  ];

  for (const key of updateKeys) {
    const update = payload[key];
    if (!isRecord(update)) {
      continue;
    }

    const sender = isRecord(update.from)
      ? update.from
      : isRecord(update.user)
        ? update.user
        : undefined;
    if (sender?.language_code !== undefined) {
      return sender.language_code;
    }
  }

  return undefined;
}

app.post('/telegram/webhook', async (c) => {
  const payload = await c.req.json().catch(() => null);
  if (!isRecord(payload)) {
    return c.json(
      {
        data: null,
        error: {
          code: 'INVALID_TELEGRAM_UPDATE',
          message: getBotMessage('bot.invalidWebhook', undefined)
        },
        meta: { version: '0.1.0' }
      },
      400
    );
  }

  return c.json({
	data: {
	  accepted: true,
	  service: 'telegram-bot',
	  message: getBotMessage(
	    'bot.webhookAccepted',
	    getTelegramLanguageCode(payload)
	  )
	},
	error: null,
	meta: { version: '0.1.0' }
  });
});

app.get('/health', (c) =>
  c.json({
	data: { status: 'ok', service: 'telegram-bot' },
	error: null,
	meta: { version: '0.1.0' }
  })
);

export default app;
