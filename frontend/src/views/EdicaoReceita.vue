<template>
  <div class="edicao-receita">
    <h1>Editar Receita</h1>

    <form @submit.prevent="handleSubmit">
      <div>
        <label for="nome">Nome:</label>
        <input type="text" id="nome" v-model="nome" required />
      </div>

      <div>
        <label for="ingredientes">Ingredientes:</label>
        <textarea
          id="ingredientes"
          v-model="ingredientes"
          required
          rows="4"
        ></textarea>
      </div>

      <div>
        <label for="modo_preparo">Modo de preparo:</label>
        <textarea
          id="modo_preparo"
          v-model="modoPreparo"
          required
          rows="4"
        ></textarea>
      </div>

      <div>
        <label for="tempo_preparo_minutos">Tempo de preparo (minutos):</label>
        <input
          type="number"
          id="tempo_preparo_minutos"
          v-model.number="tempoPreparoMinutos"
          required
          min="0"
        />
      </div>

      <div>
        <label for="porcoes">Porções:</label>
        <input
          type="number"
          id="porcoes"
          v-model.number="porcoes"
          required
          min="0"
        />
      </div>

      <button type="submit">Atualizar</button>
      <button type="button" @click="cancelar">Cancelar</button>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import api from "../services/api";

const nome = ref("");
const ingredientes = ref("");
const modoPreparo = ref("");
const tempoPreparoMinutos = ref<number | null>(null);
const porcoes = ref<number | null>(null);
const error = ref<string | null>(null);

const router = useRouter();
const route = useRoute();
const id = route.params.id as string;

const fetchReceita = async () => {
  error.value = null;
  try {
    const response = await api.get(`/receitas/${id}`);
    nome.value = response.data.nome;
    ingredientes.value = response.data.ingredientes;
    modoPreparo.value = response.data.modo_preparo;
    tempoPreparoMinutos.value = response.data.tempo_preparo_minutos;
    porcoes.value = response.data.porcoes;
  } catch (err: any) {
    error.value = err.response?.data?.message || "Erro ao carregar receita";
  }
};

onMounted(() => {
  fetchReceita();
});

const handleSubmit = async () => {
  error.value = null;
  try {
    await api.put(`/receitas/${id}`, {
      nome: nome.value,
      ingredientes: ingredientes.value,
      modo_preparo: modoPreparo.value,
      tempo_preparo_minutos: tempoPreparoMinutos.value,
      porcoes: porcoes.value,
    });
    router.push("/dashboard");
  } catch (err: any) {
    error.value = err.response?.data?.message || "Erro ao atualizar receita";
  }
};

const cancelar = () => {
  router.push("/dashboard");
};
</script>

<style scoped>
.edicao-receita {
  max-width: 600px;
  margin: 50px auto;
  padding: 20px;
}

form div {
  margin-bottom: 15px;
}

label {
  display: block;
  margin-bottom: 5px;
}

input,
textarea {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
}

button {
  margin-right: 10px;
  padding: 8px 15px;
  cursor: pointer;
}

.error {
  color: red;
  margin-top: 10px;
}
</style>
