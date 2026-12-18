import { StateGraph, StateSchema, MessagesValue, MemorySaver, START, END } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { ChatOpenRouter } from "@langchain/openrouter";
import { calculeaza } from "./instrumente/calculeaza.js";
import { dataSiOra } from "./instrumente/data-si-ora.js";
import { interogheazaBaza } from "./instrumente/interogheaza-baza.js";
import { cautaInDocumente } from "./instrumente/cauta-in-documente.js";
import { cautaPeWeb } from "./instrumente/cauta-pe-web.js";

const instrumente = [calculeaza, dataSiOra, interogheazaBaza, cautaInDocumente, cautaPeWeb];

// Modelul primește descrierea instrumentelor și poate cere apelarea lor
const model = new ChatOpenRouter({ model: "z-ai/glm-5.3:free" }).bindTools(instrumente);

const INSTRUCTIUNI = "Ești asistentul unui magazin online de electronice. Folosești instrumentele pentru date și calcule și nu inventezi prețuri, reguli sau cursuri valutare. Pentru informațiile de pe web, afli data de azi cu data_si_ora și spui data informației găsite. Răspunzi în limba română, pe scurt, în text simplu, fără Markdown.";

// Starea grafului: lista mesajelor, la care fiecare nod adaugă mesajele lui
const Stare = new StateSchema({ messages: MessagesValue });

// Nodul „model”: trimite modelului instrucțiunile și mesajele, apoi adaugă răspunsul lui în stare
async function nodulModel(stare) {
  const raspuns = await model.invoke([{ role: "system", content: INSTRUCTIUNI }, ...stare.messages]);
  return { messages: [raspuns] };
}

// După nodul „model”: dacă modelul a cerut instrumente, urmează nodul „instrumente”, altfel finalul
function dupaModel(stare) {
  return stare.messages.at(-1).tool_calls?.length ? "instrumente" : END;
}

export const agent = new StateGraph(Stare)
  .addNode("model", nodulModel)
  .addNode("instrumente", new ToolNode(instrumente)) // apelează instrumentele cerute de model
  .addEdge(START, "model")
  .addConditionalEdges("model", dupaModel, ["instrumente", END])
  .addEdge("instrumente", "model")
  .compile({ checkpointer: new MemorySaver() }); // salvează starea după fiecare pas, în memorie
