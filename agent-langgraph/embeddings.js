import { pipeline } from "@huggingface/transformers";

// Un model sentence-transformers, rulat local; la prima rulare se descarcă de pe Hugging Face
const extrage = await pipeline("feature-extraction", "Xenova/paraphrase-multilingual-MiniLM-L12-v2", { dtype: "q8" });

// Câte un vector de 384 de numere pentru fiecare text, normalizat (cu lungimea 1)
export async function vectori(texte) {
  const rezultat = await extrage(texte, { pooling: "mean", normalize: true });
  return rezultat.tolist();
}
