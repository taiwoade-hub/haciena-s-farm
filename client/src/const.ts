export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

export const ADMIN_PORTAL_PATH = (
  import.meta.env.VITE_ADMIN_PATH || "/hf-ops-vault-9k4m2x7p"
).replace(/\/+$/, "");

export const startLogin = () => {
  window.location.href = "/";
};
