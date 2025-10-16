<template>
  <div class="cadastro-usuario">
    <h1>Cadastrar Usuário</h1>

    <form @submit.prevent="handleRegister">
      <div>
        <label for="nome">Nome:</label>
        <input type="text" id="nome" v-model="nome" required />
      </div>

      <div>
        <label for="login">Login:</label>
        <input type="text" id="login" v-model="login" required />
      </div>

      <div>
        <label for="senha">Senha:</label>
        <input type="password" id="senha" v-model="senha" required />
      </div>

      <div>
        <label for="confirmarSenha">Confirmar Senha:</label>
        <input
          type="password"
          id="confirmarSenha"
          v-model="confirmarSenha"
          required
        />
      </div>

      <div class="botoes-cadastro">
        <button type="submit">Cadastrar</button>
        <button type="button" @click="voltar">Cancelar</button>
      </div>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const nome = ref("");
const login = ref("");
const senha = ref("");
const confirmarSenha = ref("");
const error = ref<string | null>(null);

const router = useRouter();

const handleRegister = async () => {
  error.value = null;

  if (senha.value !== confirmarSenha.value) {
    error.value = "As senhas não coincidem";
    return;
  }

  try {
    await api.post("/auth/register", {
      nome: nome.value,
      login: login.value,
      senha: senha.value,
    });
    alert("Usuário cadastrado com sucesso!");
    router.push("/");
  } catch (err: any) {
    error.value = err.response?.data?.message || "Erro ao cadastrar usuário";
  }
};

const voltar = () => {
  router.push("/");
};
</script>

<style scoped>
.cadastro-usuario {
  max-width: 400px;
  margin: 50px auto;
  padding: 20px;
  border: 1px solid #ccc;
  border-radius: 8px;
}

.cadastro-usuario form div {
  margin-bottom: 15px;
}

.cadastro-usuario label {
  display: block;
  margin-bottom: 5px;
}

.cadastro-usuario input {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
}

.botoes-cadastro button {
  display: block;
  width: 100%;
  margin-top: 10px;
}

button {
  padding: 10px 20px;
  cursor: pointer;
}

.error {
  color: red;
  margin-top: 10px;
}
</style>
