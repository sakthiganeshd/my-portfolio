import type { APIRoute } from "astro";
import { db } from "../../lib/db";
import { pageViews } from "../../lib/db/schema";
import { sql } from "drizzle-orm";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const data = await request.json();
    const path = String(data.path ?? "/").slice(0, 500);
    const referrer = data.referrer ? String(data.referrer).slice(0, 1000) : null;
    const userAgent = request.headers.get("user-agent")?.slice(0, 500) ?? null;

    await db.insert(pageViews).values({ path, referrer, userAgent });

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 500 });
  }
};

export const GET: APIRoute = async ({ request }) => {
  const url = new URL(request.url);
  const secret = url.searchParams.get("key");

  const adminKey = import.meta.env.ADMIN_KEY;
  if (!adminKey || secret !== adminKey) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const stats = await db
    .select({
      path: pageViews.path,
      views: sql<number>`count(*)`,
    })
    .from(pageViews)
    .groupBy(pageViews.path)
    .orderBy(sql`count(*) desc`);

  const total = await db
    .select({ count: sql<number>`count(*)` })
    .from(pageViews);

  return new Response(
    JSON.stringify({ totalViews: total[0].count, pages: stats }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
};
