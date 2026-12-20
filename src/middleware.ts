import { defineMiddleware } from "astro:middleware";
import { isCmsRequest } from "./lib/cms-auth";

export const onRequest = defineMiddleware(async (context, next) => {
  const path = context.url.pathname;
  const isCmsPage = path === "/cms" || path.startsWith("/cms/");
  const isCmsApi = path.startsWith("/api/cms/");
  const isLogin = path === "/cms/login" || path === "/api/cms/login";

  if ((isCmsPage || isCmsApi) && !isLogin && !isCmsRequest(context.request)) {
    if (isCmsApi) {
      return new Response(JSON.stringify({ error: "Sign in to the CMS." }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
    return context.redirect("/cms/login");
  }

  const response = await next();
  if (
    path === "/desk" ||
    path.startsWith("/cms") ||
    path.startsWith("/api/") ||
    path.startsWith("/docs/")
  ) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
});
