import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { evaluate } from "mathjs";

// mathjs evaluează doar expresii matematice, nu orice cod JavaScript, ca eval()
export const calculeaza = tool(({ expresie }) => String(evaluate(expresie)), {
  name: "calculeaza",
  description: "Calculează exact o expresie matematică, de exemplu 2 * 3499 * 0.9",
  schema: z.object({ expresie: z.string() }),
});
