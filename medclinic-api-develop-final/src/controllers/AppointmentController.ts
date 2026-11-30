import { Request, Response } from "express";

import { AppointmentService } from "../services/AppointmentService";
import { AppError } from "../utils/AppError";
import { parsePagination } from "../utils/pagination";
import { asBody } from "../utils/validation";

export class AppointmentController {
  private service = new AppointmentService();

  list = async (req: Request, res: Response): Promise<void> => {
    const pagination = parsePagination(req.query);
    res.status(200).json(await this.service.list(req.query, pagination));
  };

  getById = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    res.status(200).json(await this.service.getById(req.params.id));
  };

  schedule = async (req: Request, res: Response): Promise<void> => {
    res.status(201).json(await this.service.schedule(asBody(req.body), this.userId(req)));
  };

  attendance = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const appointment = await this.service.registerAttendance(
      req.params.id,
      asBody(req.body),
      this.userId(req)
    );
    res.status(200).json(appointment);
  };

  cancellation = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const appointment = await this.service.cancel(req.params.id, asBody(req.body), this.userId(req));
    res.status(200).json(appointment);
  };

  private userId(req: Request<{ id: string }> | Request): string {
    if (!req.user) throw new AppError("Usuario nao autenticado.", 401);
    return req.user.sub;
  }
}