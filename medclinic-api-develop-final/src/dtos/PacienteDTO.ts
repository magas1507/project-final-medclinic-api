// Dados aceitos para cadastrar/atualizar um paciente.
export interface PacienteInputDTO {
  nome: string;
  cpf: string; // aceita "123.456.789-09" ou "12345678909"
  dataNascimento: string; // "AAAA-MM-DD"
  email: string;
  telefone?: string | null;
}

// Filtros aceitos em GET /pacientes
export interface PacienteFiltersDTO {
  nome?: string;
  cpf?: string;
}
