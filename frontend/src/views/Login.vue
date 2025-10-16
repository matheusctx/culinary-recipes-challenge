<template>
  <div class="login-page">
    <h1>Login</h1>
    <form @submit.prevent="handleLogin">
      <div>
        <label for="login">Login:</label>
        <input type="text" id="login" v-model="login" required />
      </div>

      <div>
        <label for="senha">Senha:</label>
        <input type="password" id="senha" v-model="senha" required />
      </div>

      <div class="botoes-login">
        <button type="submit">Entrar</button>
        <button type="button" data-testid="btn-cadastrar" @click="goToCadastro">
          Cadastrar novo usuário
        </button>
      </div>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";
import { useUserStore } from "../store/user";

const login = ref("");
const senha = ref("");
const error = ref<string | null>(null);

const router = useRouter();
const store = useUserStore();

const handleLogin = async () => {
  error.value = null;
  try {
    const response = await api.post("/auth/login", {
      login: login.value,
      senha: senha.value,
    });
    store.login(response.data.usuario, response.data.token);
    router.push("/dashboard");
  } catch (err: any) {
    error.value = err.response?.data?.message || "Erro ao fazer login";
  }
};

const goToCadastro = () => {
  router.push("/cadastro-usuario");
};
</script>

<style scoped>
.login-page {
  max-width: 400px;
  margin: 50px auto;
  padding: 20px;
  border: 1px solid #ccc;
  border-radius: 8px;
}

.login-page form div {
  margin-bottom: 15px;
}

.login-page label {
  display: block;
  margin-bottom: 5px;
}

.login-page input {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
}

.botoes-login button {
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
