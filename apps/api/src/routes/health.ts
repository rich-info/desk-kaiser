import { Hono } from "hono";

export const healthRoutes = new Hono().get("/", (c) =>
  c.json({ status: "ok", version: "0.1.0", name: "Desk Kaiser API" }),
);
