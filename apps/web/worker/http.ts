import { handleJournal } from "./journal.ts";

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
  let uid: string;
  try {
    uid = await verify(request);
    if (!uid) throw new Error("Not signed in");
  } catch {
    return privateResponse(
      Response.json({ error: "unauthorized" }, { status: 401 }),
    );
  }
  try {
    return privateResponse(await handleJournal(request, env, uid));
  } catch {
    // Avoid logging request bodies, identifiers, SQL errors or bearer tokens.
    return privateResponse(
      Response.json({ error: "temporarily_unavailable" }, { status: 503 }),
    );
  }
}
