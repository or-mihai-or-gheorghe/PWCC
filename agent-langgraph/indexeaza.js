import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { vectori } from "./embeddings.js";

// Preindexarea: fiecare document din directorul documente devine un vector, salvat în index.json
const fisiere = readdirSync("documente");
const texte = fisiere.map((fisier) => readFileSync(`documente/${fisier}`, "utf8"));
const v = await vectori(texte);

const index = fisiere.map((fisier, i) => ({ fisier, text: texte[i], vector: v[i] }));
writeFileSync("index.json", JSON.stringify(index));
console.log(`Am indexat ${index.length} documente, cu vectori de ${v[0].length} de numere.`);
