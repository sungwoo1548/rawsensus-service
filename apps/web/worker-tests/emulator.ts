// Only wrangler.emulator.jsonc imports this entry. It cannot verify production tokens.
import { serveApi, type StorageEnv } from "../worker/http";
async function lookup(request: Request) {
  const idToken = request.headers
    .get("Authorization")
    ?.match(/^Bearer (.+)$/)?.[1];
  if (!idToken) throw new Error("Missing token");
  const response = await fetch(
    "http://127.0.0.1:19099/identitytoolkit.googleapis.com/v1/accounts:lookup?key=demo-key",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    },
  );
  if (!response.ok) throw new Error("Invalid token");
  const { users } = await response.json<{ users: { localId: string }[] }>();
  return users[0].localId;
}
export default {
  fetch(request: Request, env: StorageEnv) {
    if (new URL(request.url).pathname === "/ready")
      return new Response("ready");
    return serveApi(request, env, lookup);
  },
};
