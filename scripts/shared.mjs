import { resolve } from "node:path";

export const root = resolve(import.meta.dirname, "..");
export const shared = resolve(
  process.env.PERSONAL_DEVELOPER_ROOT || resolve(root, "../0.for-developer"),
);
