import { Request, Response } from "express";

import { PacienteService } from "../services/PacienteService";
import { parsePagination } from "../utils/pagination";
import { asBody, queryString } from "../utils/validation";

export class PacienteController {
  private service = new PacienteService();

  // GET /pacientes?nome=&cpf=&page=&limit=
  list = async (req: Request, res: Response): Promise<void> => {
    const pagination = parsePagination(req.query);
    const filters = { nome: queryString(req.query.nome), cpf: queryString(req.query.cpf) };
    res.status(200).json(await this.service.list(filters, pagination));
  };

  getById = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    res.status(200).json(await this.service.getById(req.params.id));
  };

  create = async (req: Request, res: Response): Promise<void> => {
    res.status(201).json(await this.service.create(asBody(req.body)));
  };

  update = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    res.status(200).json(await this.service.update(req.params.id, asBody(req.body)));
  };

  remove = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    await this.service.remove(req.params.id);
    res.status(204).send();
  };
}
