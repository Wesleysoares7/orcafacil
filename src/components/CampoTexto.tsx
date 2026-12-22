import { useId, useState, type InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
};

export function CampoTexto({ label, id, ...props }: Props) {
  const generatedId = useId();
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const inputId = id ?? (label ? generatedId : undefined);
  const input = props.type === "password" ? (
    <div className="campo-texto-senha" style={{ display: "grid", position: "relative" }}>
      <input
        {...props}
        id={inputId}
        type={mostrarSenha ? "text" : "password"}
        style={{ ...props.style, paddingRight: "44px", boxSizing: "border-box" }}
      />
      <button
        type="button"
        aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
        aria-pressed={mostrarSenha}
        disabled={props.disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setMostrarSenha((mostrar) => !mostrar)}
        style={{ position: "absolute", right: "4px", top: "50%", transform: "translateY(-50%)", background: "transparent", color: "var(--text-secondary)", boxShadow: "none", padding: "8px", lineHeight: 0 }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          {!mostrarSenha && <path d="M4 4l16 16" />}
        </svg>
      </button>
    </div>
  ) : (
    <input id={inputId} {...props} />
  );
  if (!label) return input;

  return (
    <div>
      <label htmlFor={inputId} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
        {label}
      </label>
      {input}
    </div>
  );
}
