import { useId, type InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
};

export function CampoTexto({ label, id, ...props }: Props) {
  const generatedId = useId();
  if (!label) return <input id={id} {...props} />;

  const inputId = id ?? generatedId;
  return (
    <div>
      <label htmlFor={inputId} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
        {label}
      </label>
      <input id={inputId} {...props} />
    </div>
  );
}
