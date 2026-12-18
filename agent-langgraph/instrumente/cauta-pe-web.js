import { tool } from "@langchain/core/tools";
import { z } from "zod";

export const cautaPeWeb = tool(
  async ({ cautare }) => {
    const raspuns = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.TAVILY_API_KEY}` },
      body: JSON.stringify({ query: cautare, max_results: 3 }),
    });
    if (!raspuns.ok) throw new Error(await raspuns.text()); // de exemplu, cheie greșită sau limită depășită
    const { results } = await raspuns.json();
    return results.map((rezultat) => `${rezultat.title} (${rezultat.url}): ${rezultat.content}`).join("\n\n");
  },
  {
    name: "cauta_pe_web",
    description: "Caută pe web informații actuale, de exemplu cursul valutar. Rezultatele pot fi vechi: compară data lor cu data de azi.",
    schema: z.object({ cautare: z.string() }),
  },
);
