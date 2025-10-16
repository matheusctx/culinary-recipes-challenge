import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { generateRecipePdfStream } from "../utils/pdf";

/**
 * @swagger
 * tags:
 *   name: Receitas
 *   description: CRUD de receitas
*/
export class RecipeController {
  /**
   * @swagger
   * /receitas:
   *   post:
   *     summary: Cria uma nova receita
   *     tags: [Receitas]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nome:
   *                 type: string
   *               tempo_preparo_minutos:
   *                 type: integer
   *               porcoes:
   *                 type: integer
   *               modo_preparo:
   *                 type: string
   *               ingredientes:
   *                 type: string
   *               id_categorias:
   *                 type: integer
   *                 nullable: true
   *     responses:
   *       201:
   *         description: Receita criada com sucesso
   */
  static async create(req: Request, res: Response) {
    const usuarioId = req.usuarioId!;
    const {
      nome,
      tempo_preparo_minutos,
      porcoes,
      modo_preparo,
      ingredientes,
      id_categorias,
    } = req.body;
    const now = new Date();

    const receita = await prisma.receita.create({
      data: {
        id_usuarios: usuarioId,
        id_categorias: id_categorias ?? null,
        nome,
        tempo_preparo_minutos,
        porcoes,
        modo_preparo,
        ingredientes,
        criadoEm: now,
        alteradoEm: now,
      },
    });
    return res.status(201).json(receita);
  }

  /**
   * @swagger
   * /receitas:
   *   get:
   *     summary: Lista todas as receitas do usuário autenticado
   *     tags: [Receitas]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - name: q
   *         in: query
   *         schema:
   *           type: string
   *         description: Filtro pelo nome da receita
   *     responses:
   *       200:
   *         description: Lista de receitas retornada com sucesso
   */
  static async list(req: Request, res: Response) {
    const usuarioId = req.usuarioId!;
    const q = String(req.query.q ?? "");
    const where: any = { id_usuarios: usuarioId };
    
    if (q) { where.nome = { contains: q }; }

    const receitas = await prisma.receita.findMany({
      where: {
        id_usuarios: usuarioId,
        ...(q ? { nome: { contains: q } } : {}),
      },
      orderBy: { criadoEm: 'desc' },
    });

    return res.json(receitas);
  }

  /**
   * @swagger
   * /receitas/{id}:
   *   get:
   *     summary: Obtém uma receita específica
   *     description: Retorna os detalhes de uma receita pertencente ao usuário autenticado.
   *     tags:
   *       - Receitas
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: ID da receita
   *         schema:
   *           type: integer
   *           example: 1
   *     responses:
   *       200:
   *         description: Receita encontrada com sucesso
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 id:
   *                   type: integer
   *                   example: 1
   *                 nome:
   *                   type: string
   *                   example: "Bolo de Cenoura"
   *                 tempo_preparo_minutos:
   *                   type: integer
   *                   example: 45
   *                 porcoes:
   *                   type: integer
   *                   example: 8
   *                 modo_preparo:
   *                   type: string
   *                   example: "Misture os ingredientes e asse por 40 minutos."
   *                 ingredientes:
   *                   type: string
   *                   example: "Cenoura, farinha, açúcar, ovos..."
   *       404:
   *         description: Receita não encontrada ou sem permissão
  */
  static async get(req: Request, res: Response) {
    const id = Number(req.params.id);
    const usuarioId = req.usuarioId!;
    const receita = await prisma.receita.findUnique({ where: { id } });
    if (!receita || receita.id_usuarios !== usuarioId)
      return res.status(404).json({ message: "Não encontrada" });
    return res.json(receita);
  }

  /**
   * @swagger
   * /receitas/{id}:
   *   put:
   *     summary: Atualiza uma receita existente
   *     description: Atualiza os dados de uma receita pertencente ao usuário autenticado.
   *     tags:
   *       - Receitas
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: ID da receita a ser atualizada
   *         schema:
   *           type: integer
   *           example: 1
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nome:
   *                 type: string
   *                 example: "Bolo de Chocolate"
   *               tempo_preparo_minutos:
   *                 type: integer
   *                 example: 50
   *               porcoes:
   *                 type: integer
   *                 example: 10
   *               modo_preparo:
   *                 type: string
   *                 example: "Bata tudo e leve ao forno por 45 minutos."
   *               ingredientes:
   *                 type: string
   *                 example: "Farinha, açúcar, chocolate em pó, ovos..."
   *               id_categorias:
   *                 type: integer
   *                 nullable: true
   *                 example: 2
   *     responses:
   *       200:
   *         description: Receita atualizada com sucesso
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 id:
   *                   type: integer
   *                   example: 1
   *                 nome:
   *                   type: string
   *                   example: "Bolo de Chocolate"
   *       404:
   *         description: Receita não encontrada ou sem permissão
  */
  static async update(req: Request, res: Response) {
    const id = Number(req.params.id);
    const usuarioId = req.usuarioId!;
    const receita = await prisma.receita.findUnique({ where: { id } });
    if (!receita || receita.id_usuarios !== usuarioId)
      return res
        .status(404)
        .json({ message: "Não encontrada ou sem permissão" });
    const {
      nome,
      tempo_preparo_minutos,
      porcoes,
      modo_preparo,
      ingredientes,
      id_categorias,
    } = req.body;
    const updated = await prisma.receita.update({
      where: { id },
      data: {
        nome,
        tempo_preparo_minutos,
        porcoes,
        modo_preparo,
        ingredientes,
        id_categorias: id_categorias ?? null,
        alteradoEm: new Date(),
      },
    });
    return res.json(updated);
  }

  /**
   * @swagger
   * /receitas/{id}:
   *   delete:
   *     summary: Remove uma receita
   *     description: Exclui permanentemente uma receita pertencente ao usuário autenticado.
   *     tags:
   *       - Receitas
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: ID da receita a ser removida
   *         schema:
   *           type: integer
   *           example: 1
   *     responses:
   *       204:
   *         description: Receita removida com sucesso (sem conteúdo)
   *       404:
   *         description: Receita não encontrada ou sem permissão
  */
  static async remove(req: Request, res: Response) {
    const id = Number(req.params.id);
    const usuarioId = req.usuarioId!;
    const receita = await prisma.receita.findUnique({ where: { id } });
    if (!receita || receita.id_usuarios !== usuarioId)
      return res
        .status(404)
        .json({ message: "Não encontrada ou sem permissão" });
    await prisma.receita.delete({ where: { id } });
    return res.status(204).send();
  }

  /**
   * @swagger
   * /receitas/{id}/print:
   *   get:
   *     summary: Gera um PDF da receita
   *     description: Gera e faz o download em PDF de uma receita pertencente ao usuário autenticado.
   *     tags:
   *       - Receitas
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: ID da receita a ser impressa em PDF
   *         schema:
   *           type: integer
   *           example: 1
   *     responses:
   *       200:
   *         description: PDF gerado com sucesso
   *         content:
   *           application/pdf:
   *             schema:
   *               type: string
   *               format: binary
   *       404:
   *         description: Receita não encontrada ou sem permissão
  */
  static async print(req: Request, res: Response) {
    const id = Number(req.params.id);
    const usuarioId = req.usuarioId!;
    const receita = await prisma.receita.findUnique({ where: { id } });
    if (!receita || receita.id_usuarios !== usuarioId)
      return res
        .status(404)
        .json({ message: "Não encontrada ou sem permissão" });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${receita.nome || "receita"}.pdf"`,
    );

    const stream = generateRecipePdfStream(receita);
    stream.pipe(res);
  }
}
