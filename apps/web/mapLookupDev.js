import { Readable } from "node:stream";
import { serveApi } from "./worker/http.ts";

// Handle only map previews here. Other API requests continue to the existing proxy.
export const mapLookupDev = {
  name: "local-map-link",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (req.url?.split("?")[0] !== "/api/map-link") return next();
      try {
        const request = new Request("http://127.0.0.1/api/map-link", {
          method: req.method,
          headers: req.headers,
          ...(req.method === "POST" && {
            body: Readable.toWeb(req),
            duplex: "half",
          }),
        });
        const response = await serveApi(request, {}, async () => "");
        res.writeHead(response.status, Object.fromEntries(response.headers));
        res.end(await response.text());
      } catch (error) {
        next(error);
      }
    });
  },
};
