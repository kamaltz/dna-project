import app from "./.open-next/worker.js";
export * from "./.open-next/worker.js";

export default {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === "www.dnaproject.id") {
      url.hostname = "dnaproject.id";
      url.protocol = "https:";
      return Response.redirect(url.toString(), 308);
    }
    return app.fetch(request, env, ctx);
  },
};
