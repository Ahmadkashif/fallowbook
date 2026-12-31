import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "@/client/account-forms";
export const metadata: Metadata = { title: "Create account" };
export default function Page() {
  return <main className="door"><div><h1>Create your account</h1><SignUpForm /><p>Have an account? <Link href="/sign-in">Sign in</Link></p></div><div className="limits"><h2>What you need to hand</h2><ul><li>What a wheat crop costs you, an acre.</li><li>The yields you remember, or a spreadsheet of them.</li><li>A probe reading, if you took one.</li></ul><p>No card is asked for. The free time is 60 days.</p></div></main>;
}
