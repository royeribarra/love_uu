/** Login de prueba sin Google. Solo existe fuera de producción y con AUTH_FAKE=1. */
export const fakeAuthEnabled =
  process.env.AUTH_FAKE === "1" && process.env.NODE_ENV !== "production";

export const googleAuthEnabled = !!process.env.AUTH_GOOGLE_ID && !!process.env.AUTH_GOOGLE_SECRET;
