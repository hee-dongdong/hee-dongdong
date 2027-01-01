import { serve } from "@hono/node-server"
import { serveStatic } from "@hono/node-server/serve-static"
import { Hono } from "hono"

const app = new Hono()
app.use("*", serveStatic({ root: "./dist" }))

serve({
  fetch: app.fetch,
  hostname: "0.0.0.0",
  port: Number(process.env.PORT ?? 3000),
}, ({ port }) => console.log(`Listening on port ${port}`))
