import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Help", description: "Answers on costs, yields, probe readings, pasting and printing.", alternates: { canonical: "/help" } };
const parts: [string, [string, string][]][] = [
  ["Reading the numbers", [
    ["Why does a rested field pay so little a year?", "It gives one crop in two years. The money from that crop, less the cost of the resting year, is split over both. If you compare one crop with one crop, resting looks better than it is."],
    ["What is a poor year?", "One harvest in five was this low or lower. A good year is one in five this high or higher. The middle one has as many above it as below."],
    ["Why did a poor crop not cost me the harvest?", "If the grain would not pay for the combine, the sums leave the crop standing. You lose what you put into planting it, and no more."],
    ["Is crop insurance counted?", "The premium is one of the starting costs. A payment for a lost crop is not counted, and neither are government programs. Ask your agent what a loss would pay, and keep it in mind beside the poor year."],
    ["Will it tell me what to do?", "No. We tested a rule that did, and planting every time beat it. You see the money and the risk, and you choose."],
  ]],
  ["Your field's own past", [
    ["How do I paste my harvests?", "Open Harvests. Copy the rows with their headings: field, acres, year, after, bushels, water, price, note. Under after, write wheat or rest. A field that isn't in the book yet is made when you give its acres."],
    ["When do my own yields count?", "Once a field has five harvests of a kind. Until then it uses starting yields from plots at three Colorado sites, and the page says so. You can type your own at any time."],
    ["What is the year of a harvest?", "The summer you cut it. Wheat planted in fall 2025 is the 2026 harvest."],
    ["Why doesn't the probe reading change anything?", "In our test, water at planting did not sort the good fields from the bad. So the reading is kept as a fact and moves no number. After some years you can look back and see what it meant on your own ground."],
  ]],
  ["The book", [
    ["I saved the wrong choice.", "Open the field, choose again and save. The history keeps both, with names and times."],
    ["Do new costs change old falls?", "No. A saved fall keeps the numbers it was made with. Open it and change them there if they were wrong."],
    ["Can my consultant work in it?", "Yes. Invite them under Workspace. Everyone in a workspace sees all its fields and money, so give a consultant with several growers their own workspace if that matters."],
    ["How do I get everything out?", "Workspace has one download with all of it. Harvests and Choices have their own spreadsheets."],
  ]],
];
export default function Page() {
  return (
    <main className="page">
      <h1>Help</h1>
      {parts.map(([h, qs], k) => <section key={h} className="duo top wide-right"><h2>{h}</h2><div className="ask">{qs.map(([q, a], j) => <details key={q} open={!k && !j}><summary>{q}</summary><p>{a}</p></details>)}</div></section>)}
      <section><p>Not here? <Link href="/contact">Write to us</Link>.</p></section>
    </main>
  );
}
