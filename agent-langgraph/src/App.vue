<script setup>
import { ref } from "vue";

const conversatie = crypto.randomUUID(); // același id pentru toate întrebările din pagină
const pasi = ref([]); // întrebările și pașii grafului, afișați cu v-for
const intrebare = ref(""); // textul din câmp
const asteapta = ref(false); // true până răspunde agentul
const mesajEroare = ref("");

async function intreaba() {
  pasi.value.push({ nod: "tu", text: intrebare.value });
  const corp = JSON.stringify({ intrebare: intrebare.value, conversatie });
  intrebare.value = "";
  mesajEroare.value = "";
  asteapta.value = true;
  try {
    const raspuns = await fetch("/api/agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: corp,
    });
    const date = await raspuns.json();
    pasi.value.push(...date.pasi);
    if (!raspuns.ok) mesajEroare.value = date.eroare;
  } catch {
    // Răspunsul nu este JSON: proxy-ul Vite nu a putut ajunge la serverul Express
    mesajEroare.value = "Serverul nu răspunde";
  }
  asteapta.value = false;
}
</script>

<template>
  <h1>Asistentul magazinului</h1>
  <template v-for="(pas, index) in pasi" :key="index">
    <details v-if="pas.instrument">
      <summary>instrumente: rezultatul lui {{ pas.instrument }}</summary>
      {{ pas.text }}
    </details>
    <p v-else>{{ pas.nod }}: {{ pas.text }}</p>
  </template>
  <p v-if="asteapta">Agentul lucrează…</p>
  <p v-if="mesajEroare">Eroare: {{ mesajEroare }}</p>
  <form @submit.prevent="intreaba">
    <label>Întrebarea <input v-model.trim="intrebare"></label>
    <button :disabled="!intrebare || asteapta">Întreabă</button>
  </form>
</template>
