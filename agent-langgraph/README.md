# Un agent cu LangGraph

Asistentul unui magazin online de electronice: un agent scris cu LangGraph.js, într-un server Express, și o pagină Vue care afișează pașii agentului. Agentul răspunde la întrebări ca „Care este cel mai ieftin laptop din stoc și cât costă în euro, cu reducerea pentru studenți?” cu ajutorul a cinci instrumente: un calcul, data și ora, o interogare a bazei de date a magazinului, o căutare în regulile magazinului și o căutare pe web. Construcția pas cu pas și explicațiile sunt în pagina de seminar [Un agent cu LangGraph](https://mihai-gheorghe.gitbook.io/pwcc-suport-seminar/agent-langgraph).

| Fișier | Rol |
| --- | --- |
| `agent.js` | graful: nodurile `model` și `instrumente`, muchia condiționată și checkpoint-urile |
| `server.js` | ruta `POST /api/agent`, care rulează graful, și ruta `GET /api/agent/:conversatie`, cu checkpoint-urile unei conversații |
| `instrumente/` | cele cinci instrumente, câte unul în fiecare fișier |
| `creeaza-baza.js` | creează baza SQLite `magazin.db`, cu produsele magazinului |
| `documente/` | regulile magazinului, câte un fișier Markdown pentru fiecare subiect |
| `embeddings.js` | modelul care calculează vectorii textelor, rulat local |
| `indexeaza.js` | preindexarea: salvează textele documentelor și vectorii lor în `index.json` |
| `src/App.vue` | pagina |
| `vite.config.js` | proxy-ul care trimite cererile de rețea (request-urile HTTP) ale paginii la serverul Express |
| `.env.example` | modelul fișierului `.env.local`, cu cheile API |

Fișierele `magazin.db` și `index.json` nu se află în repository: le creează scripturile. Nici cheile din `.env.local` nu ajung în repository, pentru că `.gitignore` exclude fișierele `.env`.

## 1. Cheile API

Agentul folosește două servicii, ambele cu planuri gratuite:

- **OpenRouter**, pentru modelul de limbaj gratuit `z-ai/glm-5.3:free`. Cheia se creează în pagina [openrouter.ai/settings/keys](https://openrouter.ai/settings/keys). Modelele gratuite acceptă cel mult 20 de request-uri pe minut și 50 pe zi, pentru conturile care au cumpărat, în total, credit de mai puțin de 10 dolari; o întrebare consumă între două și patru request-uri.
- **Tavily**, pentru căutarea pe web. Cheia apare în contul gratuit de pe [app.tavily.com](https://app.tavily.com), care are 1000 de căutări pe lună.

În directorul proiectului:

```bash
cp .env.example .env.local
```

În `.env.local`, în locul textelor `cheia-openrouter` și `cheia-tavily` se scriu cele două chei.

## 2. Instalarea

Proiectul cere Node.js 22.18 sau 24.12, ori o versiune mai nouă. În directorul proiectului:

```bash
ONNXRUNTIME_NODE_INSTALL=skip npm install
```

Modelul care calculează vectorii rulează cu ONNX Runtime, din pachetul `onnxruntime-node`. În WSL și în Linux, pe procesoarele x64, scriptul de instalare al acestui pachet descarcă implicit și bibliotecile pentru plăcile video NVIDIA (CUDA), de care proiectul nu are nevoie: `ONNXRUNTIME_NODE_INSTALL=skip` sare peste ele. Pe un Mac cu procesor Intel, versiunea 1.30 a pachetului nu are motorul compilat, deci căutarea în documente nu funcționează.

Pachetele și modelul pentru vectori ocupă aproximativ 850 MB.

## 3. Baza de date și preindexarea

```bash
node creeaza-baza.js
node indexeaza.js
```

`creeaza-baza.js` creează `magazin.db` și afișează `[Object: null prototype] { produse: 6 }`. În Node.js 22, terminalul afișează și un avertisment `ExperimentalWarning`: în această versiune, modulul `node:sqlite` este încă experimental.

La prima rulare, `indexeaza.js` descarcă de pe Hugging Face modelul `paraphrase-multilingual-MiniLM-L12-v2`, de 118 MB, apoi afișează „Am indexat 6 documente, cu vectori de 384 de numere.” După o modificare a documentelor, scriptul se rulează din nou, iar serverul se repornește, pentru că citește `index.json` la pornire.

## 4. Rularea

Serverul Express, într-un terminal:

```bash
npm run server
```

Pagina, prin serverul de dezvoltare Vite, într-un al doilea terminal:

```bash
npm run dev
```

Apoi se deschide în browser adresa `http://localhost:5173`. Câteva întrebări de încercat:

- „Care este cel mai ieftin laptop din stoc și cât costă în euro, cu reducerea pentru studenți?” folosește toate cele cinci instrumente;
- „Ce laptopuri sub 5000 de lei aveți în stoc?” folosește interogarea bazei de date;
- „Care este cel mai ieftin laptop din stoc?”, urmată de „Și cât costă cu reducerea pentru studenți?”, arată memoria conversației.

Agentul se poate folosi și fără pagină, din terminal:

```bash
curl -X POST http://localhost:3000/api/agent -H "Content-Type: application/json" -d '{"intrebare": "Ce dată este azi?", "conversatie": "ana"}'
curl http://localhost:3000/api/agent/ana
```

Prima comandă întoarce pașii agentului, iar a doua, checkpoint-urile conversației „ana”. Checkpoint-urile stau în memoria serverului, deci conversațiile se pierd când serverul repornește, de exemplu când `--watch` îl repornește după salvarea unui fișier.
