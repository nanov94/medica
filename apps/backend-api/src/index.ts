import { Hono } from "hono";
import { requestId } from "hono/request-id";
import type { ApiEnvelope } from "@medica/contracts";

type Env = {
  Bindings: {
	SUPABASE_URL: string;
	SUPABASE_SERVICE_ROLE_KEY: string;
  };
};

const app = new Hono<Env>();

app.use("*", requestId());

app.onError((err, c) => {
  const payload: ApiEnvelope<null> = {
	data: null,
	error: { code: "INTERNAL_ERROR", message: err.message },
	meta: { request_id: c.get("requestId"), version: "0.1.0" }
  };

  return c.json(payload, 500);
});

app.get("/health", (c) => {
  const payload: ApiEnvelope<{ status: string; service: string }> = {
	data: { status: "ok", service: "backend-api" },
	error: null,
	meta: { request_id: c.get("requestId"), version: "0.1.0" }
  };

  return c.json(payload);
});

app.notFound((c) => {
  const payload: ApiEnvelope<null> = {
	data: null,
	error: { code: "NOT_FOUND", message: "Route not found" },
	meta: { request_id: c.get("requestId"), version: "0.1.0" }
  };

  return c.json(payload, 404);
});

export default app;
