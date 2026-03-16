import type { APIRoute } from "astro";
import { db } from "../../lib/db";
import { contacts } from "../../lib/db/schema";
import { desc } from "drizzle-orm";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const url = new URL(request.url);
  const secret = url.searchParams.get("key");

  // Simple secret key auth — set ADMIN_KEY in your .env
  const adminKey = import.meta.env.ADMIN_KEY;
  if (!adminKey || secret !== adminKey) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const messages = await db
    .select()
    .from(contacts)
    .orderBy(desc(contacts.createdAt))
    .limit(50);

  return new Response(JSON.stringify({ messages }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
