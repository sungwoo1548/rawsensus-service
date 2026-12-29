// Some phones preview the site over local HTTP, where randomUUID is unavailable.
export const localRecordId = () =>
  crypto.randomUUID?.() ??
  "local-" + crypto.getRandomValues(new Uint32Array(4)).join("-");
