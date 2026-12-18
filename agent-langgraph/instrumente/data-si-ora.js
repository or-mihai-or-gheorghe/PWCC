import { tool } from "@langchain/core/tools";
import { z } from "zod";

// Modelul nu știe ce dată este azi: o află de la serverul pe care rulează aplicația
export const dataSiOra = tool(
  () => new Date().toLocaleString("ro-RO", { timeZone: "Europe/Bucharest", dateStyle: "full", timeStyle: "short" }),
  {
    name: "data_si_ora",
    description: "Dă data și ora curente, în România",
    schema: z.object({}), // instrumentul nu are parametri
  },
);
