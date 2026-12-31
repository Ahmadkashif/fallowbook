import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { product } from "@config";
import { env } from "@/server/env";
import "./globals.css";

const slab = localFont({ src: "../../brand/fonts/hepta-slab.woff2", weight: "1 900", display: "optional", variable: "--slab" });
const text = localFont({ src: "../../brand/fonts/hanken-grotesk.woff2", weight: "100 900", display: "optional", variable: "--text" });
const description = "Plant wheat again or rest the field? See what each pays an acre in a poor, a middle and a good year, on your own costs, and keep the record field by field.";
export const metadata: Metadata = { metadataBase: new URL(env.appUrl), title: { default: `${product.name}: wheat again, or a year of rest`, template: `%s | ${product.name}` }, description, openGraph: { siteName: product.name, type: "website", description, images: [{ url: "/share.png", width: 1200, height: 630, alt: "Fallowbook: wheat again, or a year of rest?" }] }, twitter: { card: "summary_large_image" } };
export const viewport = { themeColor: "#dce8f2" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${slab.variable} ${text.variable}`}><body>{children}</body></html>;
}
