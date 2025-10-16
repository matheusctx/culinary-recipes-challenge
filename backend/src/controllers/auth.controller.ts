import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

/**
 * @swagger
 * tags:
 *   name: Autenticação
 *   description: Endpoints de registro e login
*/
export class AuthController {
  /**
   * @swagger
   * /auth/register:
   *   post:
   *     summary: Cria um novo usuário
   *     tags: [Autenticação]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nome:
   *                 type: string
   *               login:
   *                 type: string
   *               senha:
   *                 type: string
   *     responses:
   *       201:
   *         description: Usuário criado com sucesso
   *       409:
   *         description: Login já existe
   */
  static async register(request: Request, response: Response) {
    const { nome, login, senha } = request.body;
    
    if (!login || !senha) {
      return response.status(400).json({ 
        message: 'Login e senha são obrigatórios' 
      });
    }

    const exists = await prisma.usuario.findUnique({ where: { login } });

    if (exists) {
      return response.status(409).json({ message: 'Login já existe' });
    }

    const hash = await bcrypt.hash(senha, 10);
    const now = new Date();

    const user = await prisma.usuario.create({
      data: { 
        nome, 
        login, 
        senha: hash, 
        criadoEm: now, 
        alteradoEm: now 
      }
    });

    return response.status(201).json({ 
      id: user.id, 
      login: user.login, 
      nome: user.nome 
    });
  }

  /**
   * @swagger
   * /auth/login:
   *   post:
   *     summary: Realiza o login de um usuário
   *     description: Autentica o usuário com base no login e senha, retornando um token JWT válido por 7 dias.
   *     tags:
   *       - Autenticação
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - login
   *               - senha
   *             properties:
   *               login:
   *                 type: string
   *                 example: joaodasilva
   *               senha:
   *                 type: string
   *                 example: 123456
   *     responses:
   *       200:
   *         description: Login realizado com sucesso
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 token:
   *                   type: string
   *                   description: Token JWT válido por 7 dias
   *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   *                 usuario:
   *                   type: object
   *                   properties:
   *                     id:
   *                       type: integer
   *                       example: 1
   *                     login:
   *                       type: string
   *                       example: joaodasilva
   *                     nome:
   *                       type: string
   *                       example: João da Silva
   *       400:
   *         description: Login ou senha não informados
   *       401:
   *         description: Credenciais inválidas
   */
  static async login(request: Request, response: Response) {
    const { login, senha } = request.body;
    
    if (!login || !senha) {
      return response.status(400).json({ message: 'Login e senha são obrigatórios' });
    }

    const user = await prisma.usuario.findUnique({ where: { login } });

    if (!user) {
      return response.status(401).json({ message: 'Credenciais inválidas' });
    }

    const match = await bcrypt.compare(senha, user.senha);

    if (!match) {
      return response.status(401).json({ message: 'Credenciais inválidas' });
    }

    const token = jwt.sign({}, process.env.JWT_SECRET || 'secret', { 
      subject: String(user.id), expiresIn: '7d' 
    });

    return response.json({ 
      token, 
      usuario: { 
        id: user.id, 
        login: user.login, 
        nome: user.nome 
      } 
    });
  }
}
