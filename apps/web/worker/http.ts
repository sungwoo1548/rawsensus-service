import { handleFeed } from "./feed.ts";
import { handleJournal } from "./journal.ts";
import { handleMapLookup } from "./mapLookup.ts";

import type { JournalEnv as StorageEnv } from "./validation";
export type { StorageEnv };

function privateResponse(response: Response) {
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "private, no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cross-Origin-Resource-Policy", "same-origin");
  headers.set("Vary", "Authorization");
  return new Response(response.body, { status: response.status, headers });
}

export async function serveApi(
  request: Request,
  env: StorageEnv,
  verify: (request: Request) => Promise<string>,
) {
  try {
    const url = new URL(request.url);
    if (url.pathname === "/api/map-link")
      return privateResponse(await handleMapLookup(request));
    if (url.pathname === "/api/feed" || url.pathname.startsWith("/api/feed/"))
      return privateResponse(await handleFeed(request, env, url));
    const uid = await verify(request).catch(() => null);
    if (!uid)
      return privateResponse(
        Response.json({ error: "unauthorized" }, { status: 401 }),
      );
    return privateResponse(await handleJournal(request, env, uid));
  } catch (error) {
    if (error instanceof Response) return privateResponse(error);
    // Avoid logging request bodies, identifiers, SQL errors or bearer tokens.
    return privateResponse(
      Response.json({ error: "temporarily_unavailable" }, { status: 503 }),
    );
  }
}
