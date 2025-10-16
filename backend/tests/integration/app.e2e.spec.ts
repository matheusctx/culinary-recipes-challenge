import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';

describe('Backend Integration Tests', () => {
  let token: string;
  let receitaId: number;

  const user = {
    nome: 'Test User',
    login: 'testuser',
    senha: '123456',
  };

  async function waitForDatabase(retries = 5, delay = 5000) {
    while (retries > 0) {
      try {
        await prisma.$queryRaw`SELECT 1`;
        return;
      } catch (err) {
        retries -= 1;
        console.log(`Aguardando banco de dados... Tentativas restantes: ${retries}`);
        await new Promise((r) => setTimeout(r, delay));
      }
      }
    throw new Error("Não foi possível conectar ao banco de dados.");
  }

  beforeAll(async () => {
    await waitForDatabase();
    await prisma.receita.deleteMany({});
    await prisma.usuario.deleteMany({});
  });

  afterAll(async () => {
    await prisma.receita.deleteMany({});
    await prisma.usuario.deleteMany({});
    await prisma.$disconnect();
  });

  it('Deve registrar um usuário', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send(user);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.login).toBe(user.login);
  });

  it('Deve logar o usuário e retornar token', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ login: user.login, senha: user.senha });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    token = res.body.token;
  });

  it('Deve criar uma receita', async () => {
    const receita = {
      nome: 'Bolo de Chocolate',
      ingredientes: 'Chocolate, Ovos, Açúcar, Farinha',
      modo_preparo: 'Misture e asse',
      tempo_preparo_minutos: 60,
      porcoes: 8,
    };

    const res = await request(app)
      .post('/receitas')
      .set('Authorization', `Bearer ${token}`)
      .send(receita);

    expect(res.status).toBe(201);
    expect(res.body.nome).toBe(receita.nome);
    receitaId = res.body.id;
  });

  it('Deve listar receitas do usuário', async () => {
    const res = await request(app)
      .get('/receitas')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0].id).toBe(receitaId);
  });

  it('Deve retornar a receita pelo id', async () => {
    const res = await request(app)
      .get(`/receitas/${receitaId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(receitaId);
  });
});
