# Sistema de Receitas - Frontend

Este projeto é o frontend do sistema de receitas, construído com **Vue 3**, **TypeScript** e **Pinia** para gerenciamento de estado. Permite cadastro, edição, exclusão, visualização e impressão de receitas de usuários autenticados.

---

## **Funcionalidades**

- Login de usuário
- Logout
- Dashboard com lista de receitas do usuário
- Cadastro de nova receita
- Edição de receita existente
- Exclusão de receita
- Impressão de receita em PDF (com token de autenticação)

---

## **Pré-requisitos**

- Node.js >= 18.x
- npm ou yarn
- Backend da aplicação rodando (ex.: `http://localhost:3000`) com endpoints:
  - `POST /auth/login`
  - `POST /auth/register`
  - `GET /receitas`
  - `POST /receitas`
  - `PUT /receitas/:id`
  - `DELETE /receitas/:id`
  - `GET /receitas/:id/print` (PDF)

---

## **Instalação**

1. Clone este repositório:

```bash
git clone <URL_DO_REPOSITORIO>
cd nome-do-projeto
```

2. Instale as dependências:

```bash
# usando npm
npm install

# ou usando yarn
yarn install
```

3. Configure as variáveis de ambiente (opcional, se necessário):

```bash
# VITE_API_URL deve apontar para o backend da aplicação.
VITE_API_URL=http://localhost:3000
```

## **Funcionalidades adicionais**

- Persistência do token: o token JWT é salvo no localStorage para manter o login mesmo após atualizar a página.
- Impressão de receitas: PDFs são abertos em nova aba utilizando fetch e Blob para enviar o token via header Authorization.

- Inputs e textareas aprimorados:
  - Textareas com pelo menos 4 linhas visíveis e sem redimensionamento
  - Inputs numéricos sem setas e sem valores negativos

## **Observações**

Certifique-se de que o backend aceite o token no header Authorization para proteger endpoints de receitas e geração de PDF.

As rotas principais do frontend:

- `/` → Login
- `/cadastro-usuario` → Cadastro de novos usuários
- `/dashboard` → Lista de receitas
- `/cadastro-receita` → Criar nova receita
- `/edicao-receita/:id` → Editar receita

## **Tecnologias utilizadas**

- Vue 3 + Composition API
- TypeScript
- Pinia (state management)
- Vue Router
- Axios / Fetch (consumo de API)
- Vite (bundler rápido)
