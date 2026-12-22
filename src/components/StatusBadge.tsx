import type { CSSProperties } from "react";

const classes = {
  enviado: "badge-sent",
  aprovado: "badge-approved",
  pago: "badge-paid",
};

export function StatusBadge({ status, style }: {
  status: "enviado" | "aprovado" | "pago";
  style?: CSSProperties;
}) {
  return <span className={`badge ${classes[status]}`} style={style}>{status}</span>;
}
