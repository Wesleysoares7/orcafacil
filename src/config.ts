export const WHATSAPP_SUPORTE = "5586981825254";
export const EMAIL_SUPORTE = "";
export const PLANOS_DIAS = [30, 90, 120, 365] as const;

export const PRECOS_LANCAMENTO = true;

export const PLANOS_DETALHES = {
  30: { dias: 30, titulo: "Mensal", precoCheio: 29.9, precoLancamento: 9.95, destaque: false },
  90: { dias: 90, titulo: "Trimestral", precoCheio: 79.9, precoLancamento: 27.45, destaque: true },
  120: { dias: 120, titulo: "Quadrimestral", precoCheio: 99.9, precoLancamento: 34.95, destaque: false },
  365: { dias: 365, titulo: "Anual", precoCheio: 269.9, precoLancamento: 94.95, destaque: false },
} as const;
