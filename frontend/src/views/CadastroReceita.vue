<template>
  <div class="cadastro-receita">
    <h1>Nova Receita</h1>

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

      <button type="submit">Salvar</button>
      <button type="button" @click="handleCancel">Cancelar</button>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const nome = ref("");
const ingredientes = ref("");
const modoPreparo = ref("");
const tempoPreparoMinutos = ref<number | null>(null);
const porcoes = ref<number | null>(null);
const error = ref<string | null>(null);

const router = useRouter();

const handleSubmit = async () => {
  error.value = null;
  try {
    await api.post("/receitas", {
      nome: nome.value,
      ingredientes: ingredientes.value,
      modo_preparo: modoPreparo.value,
      tempo_preparo_minutos: tempoPreparoMinutos.value,
      porcoes: porcoes.value,
    });
    router.push("/dashboard");
  } catch (err: any) {
    error.value = err.response?.data?.message || "Erro ao cadastrar receita";
  }
};

const handleCancel = () => {
  router.push("/dashboard");
};
</script>

<style scoped>
.cadastro-receita {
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
