import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, createRootRouteWithContext, HeadContent, Scripts } from "@tanstack/react-router";
import type { ReactNode } from "react";

import archivoCss from "@fontsource-variable/archivo/standard.css?url";
import archivoLatin from "@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2?url";

import appCss from "../styles.css?url";
import { HeaderSlim } from "../components/frame/HeaderSlim";
import { MenuHost } from "../components/frame/MenuHost";
import { NotFound } from "../components/frame/NotFound";
import { PageError } from "../components/frame/PageError";
import { SmoothScroll } from "../components/frame/SmoothScroll";
import { SoundDirector } from "../components/frame/SoundDirector";
import { TabTitle } from "../components/frame/TabTitle";
import { EYE_PHOTO_URLS } from "../components/webgl/eye/eyePhotos";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#050403" },
      { title: "Beast FX: trading robots for MetaTrader by Vitalii Kosov" },
      {
        name: "description",
        content: "Beast FX: three trading robots for MetaTrader by Vitalii Kosov, sold on MQL5.",
      },
      { name: "author", content: "Vitalii Kosov" },
      { property: "og:site_name", content: "Beast FX" },
      { property: "og:title", content: "Beast FX: trading robots for MetaTrader by Vitalii Kosov" },
      {
        property: "og:description",
        content: "Beast FX: three trading robots for MetaTrader by Vitalii Kosov, sold on MQL5.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: archivoLatin,
        crossOrigin: "anonymous",
      },
      { rel: "stylesheet", href: archivoCss },
      ...EYE_PHOTO_URLS.map((href) => ({ rel: "preload", as: "image", href })),
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: PageError,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <SmoothScroll />
      <SoundDirector />
      <TabTitle />
      <HeaderSlim />
      <MenuHost />
      <Outlet />
    </QueryClientProvider>
  );
}
