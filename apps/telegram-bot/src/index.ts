import { Hono } from "hono";

type Env = {
  Bindings: {
	TELEGRAM_BOT_TOKEN: string;
	BACKEND_API_BASE_URL: string;
  };
};

const app = new Hono<Env>();

app.post("/telegram/webhook", async (c) => {
  const payload = await c.req.json().catch(() => null);
  return c.json({
	data: {
	  accepted: Boolean(payload),
	  service: "telegram-bot"
	},
	error: null,
	meta: { version: "0.1.0" }
  });
});

app.get("/health", (c) =>
  c.json({
	data: { status: "ok", service: "telegram-bot" },
	error: null,
	meta: { version: "0.1.0" }
  })
);

export default app;
