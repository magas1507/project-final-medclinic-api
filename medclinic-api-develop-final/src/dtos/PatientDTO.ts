export interface PatientInputDTO {
  name: string;
  cpf: string;
  birthDate: string;
  email: string;
  phone?: string | null;
}

export interface PatientFiltersDTO {
  name?: string;
  cpf?: string;
}