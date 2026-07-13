export type ApiEnvelope<T> = {
  data: T | null;
  error: { code: string; message: string; details?: unknown } | null;
  meta: { request_id?: string; timestamp?: string; version: string };
};

export type IntegrationEvent<TPayload = unknown> = {
  event_id: string;
  event_type: string;
  occurred_at: string;
  producer: string;
  payload_version: string;
  payload: TPayload;
};

export const contractsVersion = "0.1.0";
