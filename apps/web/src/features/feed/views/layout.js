export function layoutNumber() {
  if (!import.meta.env.DEV || import.meta.env.MODE !== "development") return 0;
  const value = new URL(location.href).searchParams.get("look");
  return /^[1-5]$/.test(value || "") ? Number(value) : 0;
}
