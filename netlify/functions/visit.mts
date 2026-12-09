// Anonymous visit counter.
//
// The app sends one POST a day per device with a random id it made up itself
// (no cookie, no account, no IP address stored). Each visit is written as its
// own empty blob, so counting is a list by prefix and nothing is ever read,
// changed and written back:
//   u/<id>              every device ever seen
//   m/<YYYY-MM>/<id>    devices seen that month
//   d/<YYYY-MM-DD>/<id> devices seen that day
// Read the numbers with: bash tools/visit-stats.sh
import type { Config, Context } from "@netlify/functions"
import { getStore } from "@netlify/blobs"

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

export default async (req: Request, context: Context) => {
  let id: unknown
  try {
    id = (await req.json())?.id
  } catch {
    return new Response(null, { status: 400 })
  }
  if (typeof id !== "string" || !ID.test(id)) {
    return new Response(null, { status: 400 })
  }

  // Site-wide stores are shared by every deploy, so previews and branch
  // deploys count into their own store and never touch the real numbers.
  const production = context.deploy?.context === "production"
  const store = getStore(production ? "visits" : "visits-preview")

  const day = new Date().toISOString().slice(0, 10)
  const month = day.slice(0, 7)
  await Promise.all([
    store.set(`u/${id}`, day, { onlyIfNew: true }),
    store.set(`m/${month}/${id}`, "", { onlyIfNew: true }),
    store.set(`d/${day}/${id}`, "", { onlyIfNew: true }),
  ])

  return new Response(null, { status: 204 })
}

export const config: Config = {
  path: "/api/visit",
  method: "POST",
}
