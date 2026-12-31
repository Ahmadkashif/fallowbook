import type { Metadata } from "next";
import { ContactForm } from "@/client/contact";
export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };
export default function Page() {
  return <main className="door"><div><h1>Write to us</h1><ContactForm /></div><div className="limits"><h2>Worth telling us</h2><ul><li>Where you farm, and what you grow after wheat.</li><li>A number that looks wrong, with the field and the fall.</li><li>Old yields you couldn&apos;t get in, and what the rows look like.</li></ul></div></main>;
}
