import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { DatabaseSync } from "node:sqlite";

// Baza se deschide doar pentru citire: interogările scrise de model nu pot modifica datele
const baza = new DatabaseSync("magazin.db", { readOnly: true });

export const interogheazaBaza = tool(({ sql }) => JSON.stringify(baza.prepare(sql).all()), {
  name: "interogheaza_baza",
  description:
    "Rulează o interogare SQL SELECT în baza SQLite a magazinului. Tabela produse(id, nume, categorie, pret, stoc): categorie este 'laptop', 'telefon' sau 'tableta', pret este în lei, iar stoc este numărul de bucăți disponibile.",
  schema: z.object({ sql: z.string() }),
});
