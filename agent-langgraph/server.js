import express from "express";
import { agent } from "./agent.js";

const app = express();
app.use(express.json()); // corpul JSON al request-ului ajunge în req.body

// Un pas al grafului, ca text: cererile modelului, rezultatul unui instrument sau răspunsul final
function descrie(nod, mesaj) {
  if (mesaj.tool_calls?.length) {
    return { nod, text: "cere " + mesaj.tool_calls.map((apel) => `${apel.name}(${JSON.stringify(apel.args)})`).join(", ") };
  }
  return { nod, instrument: mesaj.name, text: mesaj.content };
}

app.post("/api/agent", async (req, res) => {
  const { intrebare, conversatie } = req.body;
  if (!conversatie) return res.status(400).json({ eroare: "Conversația lipsește" });
  const pasi = [];
  try {
    // thread_id alege conversația: graful pornește de la ultimul ei checkpoint
    const actualizari = await agent.stream(
      { messages: [{ role: "user", content: intrebare }] },
      { configurable: { thread_id: conversatie }, streamMode: "updates" },
    );
    for await (const actualizare of actualizari) {
      const [nod, { messages }] = Object.entries(actualizare)[0];
      for (const mesaj of messages) pasi.push(descrie(nod, mesaj));
    }
    res.json({ pasi });
  } catch (eroare) {
    console.error(eroare);
    res.status(502).json({ pasi, eroare: eroare.message });
  }
});

// Checkpoint-urile unei conversații, de la primul la ultimul
app.get("/api/agent/:conversatie", async (req, res) => {
  const checkpointuri = [];
  for await (const checkpoint of agent.getStateHistory({ configurable: { thread_id: req.params.conversatie } })) {
    checkpointuri.unshift({ pas: checkpoint.metadata.step, mesaje: checkpoint.values.messages.length, urmeaza: checkpoint.next });
  }
  res.json(checkpointuri);
});

app.listen(3000, (eroare) => {
  if (eroare) throw eroare; // de exemplu, alt server folosește deja portul
  console.log("Serverul rulează pe http://localhost:3000");
});
