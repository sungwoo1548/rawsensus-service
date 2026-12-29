import { serveApi, type StorageEnv } from "./http.ts";
import { verifyUser } from "./identity.ts";

export default {
  fetch(request: Request, env: StorageEnv & { ASSETS: Fetcher }) {
    const url = new URL(request.url);
    if (url.hostname === "rawsensus.com" && url.protocol === "http:") {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 308);
    }
    const path = url.pathname;
    if (path === "/api" || path.startsWith("/api/"))
      return serveApi(request, env, verifyUser);
    return env.ASSETS.fetch(request);
  },
};
