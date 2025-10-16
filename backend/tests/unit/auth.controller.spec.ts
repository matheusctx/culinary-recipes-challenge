import { Request, Response } from "express";
import { AuthController } from "@/controllers/auth.controller";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

jest.mock('@/lib/prisma', () => ({
  prisma: {
    usuario: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(),
}));

const mockResponse = (): Response => {
  const res: Partial<Response> = {};
  res.status = jest.fn().mockReturnValue(res as Response);
  res.json = jest.fn().mockReturnValue(res as Response);
  return res as Response;
};

const mockRequest = (body?: any, params?: any, query?: any, usuarioId?: number): Request => {
  return {
    body: body || {},
    params: params || {},
    query: query || {},
    usuarioId,
  } as unknown as Request;
};

describe("AuthController", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("deve retornar 400 se login ou senha não forem informados", async () => {
    const req = mockRequest({ login: "", senha: "" });
    const res = mockResponse();

    await AuthController.login(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Login e senha são obrigatórios" });
  });

  it("deve retornar 401 se usuário não existir", async () => {
    (prisma.usuario.findUnique as jest.Mock).mockResolvedValue(null);

    const req = {
      body: { login: "teste", senha: "123" }
    } as unknown as Request;

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    } as unknown as Response;

    await AuthController.login(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Credenciais inválidas" });
  });

  it("deve retornar token e usuário se login correto", async () => {
    (prisma.usuario.findUnique as jest.Mock).mockResolvedValue({ id: 1, login: "teste", senha: "hash", nome: "João" });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (jwt.sign as jest.Mock).mockReturnValue("token123");

    const req = mockRequest({ login: "teste", senha: "123" });
    const res = mockResponse();

    await AuthController.login(req, res);

    expect(res.json).toHaveBeenCalledWith({
      token: "token123",
      usuario: { id: 1, login: "teste", nome: "João" },
    });
  });
});
