import { Hono } from 'hono';
import type { IntegrationEvent } from '@medica/contracts';

type QueueBinding = {
  send(message: unknown): Promise<void>;
};

type Env = {
  Bindings: {
	SUPABASE_URL: string;
	SUPABASE_SERVICE_ROLE_KEY: string;
	DOCS_EVENTS_QUEUE: QueueBinding;
  };
};

const app = new Hono<Env>();

app.post('/internal/docs/ingest', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const event: IntegrationEvent<unknown> = {
	event_id: crypto.randomUUID(),
	event_type: 'docs.document_upload_received',
	occurred_at: new Date().toISOString(),
	producer: 'docs-service',
	payload_version: 'v1',
	payload: body
  };
  try {
	await c.env.DOCS_EVENTS_QUEUE.send(event);
  } catch {
	return c.json(
	  {
		data: null,
		error: { code: 'QUEUE_SEND_FAILED', message: 'Failed to queue ingest event' },
		meta: { version: '0.1.0' }
	  },
	  502
	);
  }

  return c.json({
	data: { accepted: true, status: 'queued' },
	error: null,
	meta: { version: '0.1.0' }
  });
});

app.get('/health', (c) =>
  c.json({
	data: { status: 'ok', service: 'docs-service' },
	error: null,
	meta: { version: '0.1.0' }
  })
);

export default app;
