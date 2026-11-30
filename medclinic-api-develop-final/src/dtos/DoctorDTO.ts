export interface DoctorInputDTO {
  name: string;
  crm: string;
  email: string;
  phone?: string | null;
  specialtyId: string;
}

export interface DoctorFiltersDTO {
  name?: string;
  specialtyId?: string;
}

