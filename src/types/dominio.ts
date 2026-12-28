export type StatusOrcamento = "enviado" | "aprovado" | "pago";

export type StatusAcessoMaster = "trial" | "ativo" | "vencido";

export type UsuarioMaster = {
  user_id: string;
  email: string;
  status_acesso: StatusAcessoMaster;
  criado_em: string;
  trial_ate: string | null;
  ativo_ate: string | null;
  total_orcamentos: number;
};

export type StatusAcessoUsuario = {
  pode_usar: boolean;
  plano_ativo: boolean;
  dias_restantes: number;
};

export type ItemOrcamento = {
  descricao: string;
  quantidade: number;
  valor_unitario: number;
};
