import { Request, Response } from "express";

import { ReportService } from "../services/ReportService";
import { parsePagination } from "../utils/pagination";

export class ReportController {
  private service = new ReportService();

  appointmentsByStatus = async (_req: Request, res: Response): Promise<void> => {
    res.status(200).json({ data: await this.service.appointmentsByStatus() });
  };

  appointmentsByDoctor = async (_req: Request, res: Response): Promise<void> => {
    res.status(200).json({ data: await this.service.appointmentsByDoctor() });
  };

  doctorsBySpecialty = async (_req: Request, res: Response): Promise<void> => {
    res.status(200).json({ data: await this.service.doctorsBySpecialty() });
  };

  patientsWithScheduledAppointments = async (req: Request, res: Response): Promise<void> => {
    const pagination = parsePagination(req.query);
    res.status(200).json(await this.service.patientsWithScheduledAppointments(pagination));
  };
}