import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms", alternates: { canonical: "/terms" } };
// DRAFT: needs a lawyer's review before launch, above all the parts on responsibility. The owner must add the company's name, address and governing law.
export default function Page() {
  return (
    <main className="page narrow"><h1>Terms</h1>
      <section><h2>What Fallowbook is</h2><p>A calculator and a record. It adds up the numbers you enter for two choices and keeps what you decided.</p></section>
      <section><h2>What stays with you</h2><p>The choice, and what comes of it. Yields, prices and costs are estimates. They can be wrong, and so can we. Fallowbook is not advice on farming, money, insurance or tax, and its pages don&apos;t claim to meet anyone&apos;s rules. Ask your insurance agent before you change what you plant.</p></section>
      <section><h2>Your account</h2><p>Use your own name and keep your password safe. Enter only data you may share.</p></section>
      <section><h2>Your data</h2><p>It is yours. We use it only to run the service for you.</p></section>
      <section><h2>Paying and stopping</h2><p>Plans run by the year. Stop whenever you like, and the plan ends with the year you paid for. You can still read and download your data after that.</p></section>
      <section><h2>If something goes wrong</h2><p>We work to keep the service running, and can&apos;t promise it always will. Download your book now and then.</p></section>
    </main>
  );
}
