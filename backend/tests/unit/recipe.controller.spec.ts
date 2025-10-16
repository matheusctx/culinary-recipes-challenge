import { prisma } from "@/lib/prisma";
import { RecipeController } from "@/controllers/recipe.controller";
import { generateRecipePdfStream } from "@/utils/pdf";
import { Readable, Writable } from "stream";

jest.mock("@/utils/pdf", () => ({
  generateRecipePdfStream: jest.fn(),
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    receita: {
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

const mockResponse = () => {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  setTimeout(() => res, 0);
  return res;
};

const mockPdfResponse = () => {
  const res = new Writable({
    write(chunk, encoding, callback) {
      callback();
    },
  }) as any;

  res.setHeader = jest.fn();
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);

  return res;
};

describe("RecipeController", () => {
  const usuarioId = 1;
  const baseRequest = { usuarioId } as any;

  it("deve criar uma nova receita", async () => {
    const now = new Date();
    const receitaMock = {
      id: 10,
      id_usuarios: usuarioId,
      nome: "Nova Receita",
      tempo_preparo_minutos: 30,
      porcoes: 2,
      modo_preparo: "Modo teste",
      ingredientes: "Ingredientes teste",
      id_categorias: null,
      criadoEm: now,
      alteradoEm: now,
    };

    (prisma.receita.create as jest.Mock) = jest.fn().mockResolvedValue(receitaMock);

    const req = {
      ...baseRequest,
      body: {
        nome: "Nova Receita",
        tempo_preparo_minutos: 30,
        porcoes: 2,
        modo_preparo: "Modo teste",
        ingredientes: "Ingredientes teste",
        id_categorias: null,
      },
    } as any;

    const res = mockResponse();

    await RecipeController.create(req, res);

    expect(prisma.receita.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        nome: "Nova Receita",
        id_usuarios: usuarioId,
      }),
    }));

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(receitaMock);
  });

  it("deve retornar 404 se receita não existir na listagem", async () => {
    (prisma.receita.findUnique as jest.Mock).mockResolvedValue(null);
    const req = { ...baseRequest, params: { id: "99" } };
    const res = mockResponse();

    await RecipeController.get(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: "Não encontrada" });
  });

  it("deve atualizar receita se existir e pertencer ao usuário", async () => {
    const receita = { id: 1, id_usuarios: usuarioId };
    (prisma.receita.findUnique as jest.Mock).mockResolvedValue(receita);
    (prisma.receita.update as jest.Mock).mockResolvedValue({
      ...receita,
      nome: "Atualizada",
    });

    const req = {
      ...baseRequest,
      params: { id: "1" },
      body: { nome: "Atualizada" },
    };
    const res = mockResponse();

    await RecipeController.update(req, res);

    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ nome: "Atualizada" }));
  });

  it("deve remover receita se pertencer ao usuário", async () => {
    const receita = { id: 2, id_usuarios: usuarioId };
    (prisma.receita.findUnique as jest.Mock).mockResolvedValue(receita);

    const req = { ...baseRequest, params: { id: "2" } };
    const res = mockResponse();

    await RecipeController.remove(req, res);

    expect(prisma.receita.delete).toHaveBeenCalledWith({ where: { id: 2 } });
    expect(res.status).toHaveBeenCalledWith(204);
  });

  it("deve gerar PDF da receita existente", async () => {
    const receitaMock = { id: 3, id_usuarios: usuarioId, nome: "Receita PDF" };

    (prisma.receita.findUnique as jest.Mock).mockResolvedValue(receitaMock);

    const mockStream = new Readable();
    mockStream._read = () => {};
    (generateRecipePdfStream as jest.Mock).mockReturnValue(mockStream);

    const req = { ...baseRequest, params: { id: "3" } } as any;
    const res = mockPdfResponse();

    await RecipeController.print(req, res);

    expect(res.setHeader).toHaveBeenCalledWith("Content-Type", "application/pdf");
    expect(res.setHeader).toHaveBeenCalledWith(
      "Content-Disposition",
      `attachment; filename="Receita PDF.pdf"`
    );
    expect(generateRecipePdfStream).toHaveBeenCalledWith(receitaMock);
  });
});
