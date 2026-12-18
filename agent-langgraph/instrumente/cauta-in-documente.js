import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { readFileSync } from "node:fs";
import { vectori } from "../embeddings.js";

const index = JSON.parse(readFileSync("index.json", "utf8")); // vectorii calculați de indexeaza.js

// Similaritatea cosinus a doi vectori de lungime 1: suma produselor componentelor
function similaritate(a, b) {
  return a.reduce((suma, x, i) => suma + x * b[i], 0);
}

export const cautaInDocumente = tool(
  async ({ intrebare }) => {
    const [vector] = await vectori([intrebare]);
    return index
      .map((document) => ({ ...document, scor: similaritate(vector, document.vector) }))
      .sort((a, b) => b.scor - a.scor)
      .slice(0, 2) // cele mai apropiate două documente
      .map((document) => `[${document.scor.toFixed(2)}] ${document.text}`)
      .join("\n");
  },
  {
    name: "cauta_in_documente",
    description: "Caută în regulile magazinului (reduceri, livrare, retur, garanție, plată, service) documentele cele mai apropiate de întrebare",
    schema: z.object({ intrebare: z.string() }),
  },
);
