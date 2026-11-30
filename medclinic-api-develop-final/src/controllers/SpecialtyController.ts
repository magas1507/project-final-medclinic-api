import { Request, Response } from "express";

import { SpecialtyService } from "../services/SpecialtyService";
import { parsePagination } from "../utils/pagination";
import { asBody, queryString } from "../utils/validation";

export class SpecialtyController {
  private service = new SpecialtyService();


  list = async (req: Request, res: Response): Promise<void> => {
    const pagination = parsePagination(req.query);
    const result = await this.service.list({ name: queryString(req.query.name) }, pagination);
    res.status(200).json(result);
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