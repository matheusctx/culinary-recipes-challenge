# Sistema de Receitas — Backend

API REST desenvolvida em **Node.js (Express)** com **TypeScript**, **Prisma ORM** e **Swagger** para documentação.  
Este backend gerencia **usuários, autenticação JWT e receitas** (com geração de PDF e controle por usuário).

---

## Tecnologias

- **Node.js** + **Express**
- **TypeScript**
- **Prisma ORM**
- **PostgreSQL**
- **JWT (jsonwebtoken)**
- **bcrypt**
- **Swagger UI**
- **Jest** (testes unitários e de integração)
- **Docker Compose**

---

## Pré-requisitos

Antes de começar, você precisa ter instalado:

- [Node.js (v18+)](https://nodejs.org)
- [Docker Compose](https://docs.docker.com/compose/)
- [Docker](https://www.docker.com/)
- [Git](https://git-scm.com/)

---

## Instalação

Clone o repositório e instale as dependências:

```bash
git clone https://github.com/seuusuario/culinary-recipes/backend.git
cd /culinary-recipes/backend
npm install
```

---

## Configuração do ambiente

Crie um arquivo .env na raiz do projeto com as seguintes variáveis:

```bash
# Banco de dados
DATABASE_URL="mysql://usuario:senha@db:porta/nome_do_banco"

# JWT
JWT_SECRET="chave_secreta"

# Porta
PORT="3000"
```

## Subindo os containers

Execute o comando:

```bash
docker compose up -d
```

O Docker irá:

- Criar e iniciar o container do MySQL
- Criar e iniciar o container do backend
- Aplicar automaticamente as configurações do Prisma

O servidor será iniciado em:

```bash
http://localhost:3000
```

## Documentação Swagger

Acesse a documentação interativa da API:

```bash
http://localhost:3000/docs
```
