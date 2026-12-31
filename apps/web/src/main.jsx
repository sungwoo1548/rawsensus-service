import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/nanum-myeongjo/700.css";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/noto-sans-kr";
import "./styles/index.css";
import App from "./app/App";
import { Session } from "./features/auth/Session";
import { journalKey } from "./features/meals/storage";

const root = createRoot(document.getElementById("root"));
const params = new URL(location.href).searchParams;
const walk = params.has("walk");
const edition = params.get(walk ? "walk" : "app");
const local = import.meta.env.DEV && import.meta.env.MODE === "development";
if (local && /^[1-5]$/.test(edition || "")) {
  const { default: Studio } = await import("./editions/Studio");
  root.render(<Studio edition={Number(edition)} walk={walk} />);
} else if (
  /^\/guide\/?$/.test(location.pathname) ||
  (location.pathname === "/" && !params.has("look") && !location.hash)
) {
  // Share Firebase login with the classic app, but keep the two journals separate.
  const { default: GuideApp } = await import("./app/GuideApp");
  root.render(
    <Session>
      {(session) => <GuideApp key={journalKey(session.user)} {...session} />}
    </Session>,
  );
} else {
  // Legacy deep links stay on the account app after its router clears the hash.
  if (location.pathname === "/" && location.hash && !params.has("look")) {
    history.replaceState(
      null,
      "",
      "/classic" + location.search + location.hash,
    );
  }
  root.render(
    <Session>
      {(session) => <App key={journalKey(session.user)} {...session} />}
    </Session>,
  );
}
