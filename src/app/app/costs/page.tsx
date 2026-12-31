import type { Metadata } from "next";
import { CostsForm } from "@/client/book-forms";
import { getBook, hasCosts } from "@/product/book";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "Costs" };
export default async function Page() {
  const ws = await pageWorkspace();
  return (
    <>
      <h1>What it costs you</h1>
      {hasCosts(ws) ? <p>Dollars an acre. Each new fall starts from these, and you can change them for one field.</p> : <p>These are starting numbers, not yours. They follow Colorado State University&apos;s 2023 budget for dryland wheat in the northeast of the state, rounded. The cost of a rest and the price are our own guesses. Put in your own.</p>}
      <CostsForm book={getBook(ws)} />
    </>
  );
}
