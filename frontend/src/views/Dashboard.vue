<template>
  <div class="dashboard">
    <h1>Minhas Receitas</h1>

    <div class="dashboard-header">
      <button @click="goToCadastro" class="add">Nova Receita</button>
      <button @click="logoutUser" class="logout">Sair</button>
    </div>

    <div v-if="loading">Carregando receitas...</div>
    <div v-if="error" class="error">{{ error }}</div>

    <table v-if="!loading && receitas.length">
      <thead>
        <tr>
          <th>Nome</th>
          <th>Ingredientes</th>
          <th>Modo de preparo</th>
          <th>Tempo de preparo (minutos)</th>
          <th>Porções</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="receita in receitas" :key="receita.id">
          <td>{{ receita.nome }}</td>
          <td>{{ receita.ingredientes }}</td>
          <td>{{ receita.modo_preparo }}</td>
          <td>{{ receita.tempo_preparo_minutos }}</td>
          <td>{{ receita.porcoes }}</td>
          <td>
            <button @click="editReceita(receita.id)">Editar</button>
            <button @click="deleteReceita(receita.id)">Excluir</button>
            <button @click="imprimirReceita(receita.id)">Imprimir</button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="!loading && receitas.length === 0">
      Nenhuma receita cadastrada.
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "../store/user";
import api from "../services/api";

interface Receita {
  id: number;
  titulo: string;
  descricao: string;
}

const receitas = ref<Receita[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

const router = useRouter();
const store = useUserStore();

const fetchReceitas = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await api.get(`/receitas`);
    receitas.value = response.data;
  } catch (err: any) {
    error.value = err.response?.data?.message || "Erro ao carregar receitas";
  } finally {
    loading.value = false;
  }
};

const logoutUser = () => {
  store.logout();
  router.push("/");
};

const goToCadastro = () => {
  router.push("/cadastro-receita");
};

const editReceita = (id: number) => {
  router.push(`/edicao-receita/${id}`);
};

const deleteReceita = async (id: number) => {
  if (!confirm("Deseja realmente excluir esta receita?")) return;
  try {
    await api.delete(`/receitas/${id}`);
    receitas.value = receitas.value.filter((r) => r.id !== id);
  } catch (err: any) {
    alert(err.response?.data?.message || "Erro ao excluir receita");
  }
};

const imprimirReceita = async (id: number) => {
  if (!store.token) {
    alert("Você precisa estar logado para imprimir");
    return;
  }

  try {
    const response = await fetch(`http://localhost:3000/receitas/${id}/print`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${store.token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Erro ao gerar PDF");
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    window.open(url, "_blank");
  } catch (err: any) {
    alert(err.message || "Erro ao abrir PDF");
  }
};

onMounted(() => {
  fetchReceitas();
});
</script>

<style scoped>
.dashboard {
  max-width: 1020px;
  margin: 50px auto;
  padding: 20px;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

button {
  margin: 0 5px 5px 0;
  padding: 5px 10px;
  cursor: pointer;
}

.logout {
  float: right;
  background-color: #ff4d4f;
  color: white;
}

.add {
  margin-bottom: 20px;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  border: 1px solid #ccc;
  padding: 8px;
}

th {
  background-color: #f0f0f0;
}

.error {
  color: red;
  margin-bottom: 10px;
}
</style>
