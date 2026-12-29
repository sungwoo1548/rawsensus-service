import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/nanum-myeongjo/700.css";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/noto-sans-kr";
import "./styles/index.css";
import App from "./app/App";
import { Session } from "./features/auth/Session";
import { journalKey } from "./features/meals/storage";

createRoot(document.getElementById("root")).render(
  <Session>
    {(session) => <App key={journalKey(session.user)} {...session} />}
  </Session>,
);
