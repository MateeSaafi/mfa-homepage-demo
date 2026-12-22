import type { Metadata, Viewport } from "next";
import {
  getLanguage,
  langTag,
  localeCodes,
  route,
  type Route,
} from "@/lib/site";
import { ui } from "@/content/ui";
import "../globals.css";

export const dynamicParams = false;
export function generateStaticParams() {
  return localeCodes.map((code) => ({ language: code === "en" ? [] : [code] }));
}
export const viewport: Viewport = { themeColor: "#064b40" };
export async function generateMetadata(props: Route): Promise<Metadata> {
  const code = await getLanguage(props),
    t = ui[code];
  const title = `${t.title} · ${t.preview}`;
  const image = {
    url: "/media/kabul-share.png",
    type: "image/png",
    width: 1200,
    height: 630,
    alt: `${t.title} · ${t.preview} · ${t.palace}`,
  };
  return {
    metadataBase: new URL("https://mfa-homepage-demo.vercel.app"),
    title,
    description: t.meta,
    robots: { index: false, follow: false, nocache: true, noarchive: true },
    alternates: {
      canonical: route(code),
      languages: Object.fromEntries(
        localeCodes.map((k) => [langTag(k), route(k)]),
      ),
    },
    icons: { icon: "/favicon.png" },
    openGraph: {
      type: "website",
      title,
      description: t.share,
      url: route(code),
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: t.share,
      images: [image],
    },
  };
}
export default async function Layout({
  children,
  params,
}: Route & { children: React.ReactNode }) {
  const lang = await getLanguage({ params });
  return (
    <html lang={langTag(lang)} dir={lang === "en" ? "ltr" : "rtl"}>
      <head>
        <link
          rel="preload"
          href={lang === "en" ? "/fonts/sans.woff2" : "/fonts/rtl.woff2"}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body id="top">{children}</body>
    </html>
  );
}
