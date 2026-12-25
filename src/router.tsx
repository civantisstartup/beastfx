import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { languageRewrite } from "./lib/beast/languages";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();
  const language = languageRewrite();

  const router = createRouter({
    routeTree,
    context: { queryClient, language },
    rewrite: language.rewrite,
    scrollRestoration: true,
    // every page change closes and opens like an eyelid (styles.css)
    defaultViewTransition: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  return router;
};
