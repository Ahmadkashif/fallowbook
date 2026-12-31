import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } };
// DRAFT: needs a lawyer's review before launch. The owner must add the company's name and address.
export default function Page() {
  return (
    <main className="page narrow"><h1>Privacy</h1>
      <section><h2>What we keep</h2><ul><li>Your name, email address and a scrambled form of your password.</li><li>What you enter: fields, acres, places, costs, prices, harvests, probe readings, choices and reasons.</li><li>A history of changes with names and times.</li><li>What you write on the contact page, so we can answer.</li><li>For a short time, internet addresses, to stop password guessing.</li></ul></section>
      <section><h2>Who sees it</h2><p>The people in your workspace, and nobody else. No link shows your money to someone without an account. If you pay, Stripe handles your card and we never see its number. Emails go through our mail provider. We don&apos;t sell data, show ads or use tracking cookies. We don&apos;t use your fields to make numbers for other farms.</p></section>
      <section><h2>Cookies</h2><p>One, to keep you signed in.</p></section>
      <section><h2>Getting it out and deleting it</h2><p>An owner can download everything and can delete the workspace. Deleting removes it at once from the live system, and from backups as they are replaced. Sample workspaces are deleted after 24 hours.</p></section>
    </main>
  );
}
