import { createContext, useContext, useState } from "react";

type ToastType = "sucesso" | "erro" | "info";

type Toast = {
  id: number;
  tipo: ToastType;
  mensagem: string;
  removendo: boolean;
};

type ToastContextType = {
  sucesso: (mensagem: string, duracaoMs?: number) => void;
  erro: (mensagem: string, duracaoMs?: number) => void;
  info: (mensagem: string, duracaoMs?: number) => void;
};

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [proximoId, setProximoId] = useState(0);

  const adicionarToast = (
    tipo: ToastType,
    mensagem: string,
    duracaoMs: number = 3500,
  ) => {
    const novoId = proximoId;
    setProximoId(proximoId + 1);

    setToasts((prev) => {
      const novo = [...prev, { id: novoId, tipo, mensagem, removendo: false }];
      return novo.length > 4 ? novo.slice(-4) : novo;
    });

    const timer = setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.id === novoId ? { ...t, removendo: true } : t)),
      );
      const removerTimer = setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== novoId));
      }, 300);
      return () => clearTimeout(removerTimer);
    }, duracaoMs);

    return () => clearTimeout(timer);
  };

  const removerToast = (id: number) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, removendo: true } : t)),
    );
    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 300);
    return () => clearTimeout(timer);
  };

  const contextValue: ToastContextType = {
    sucesso: (mensagem, duracaoMs) =>
      adicionarToast("sucesso", mensagem, duracaoMs),
    erro: (mensagem, duracaoMs) => adicionarToast("erro", mensagem, duracaoMs),
    info: (mensagem, duracaoMs) => adicionarToast("info", mensagem, duracaoMs),
  };

  const corPorTipo = {
    sucesso: "#10b981",
    erro: "#ef4444",
    info: "#3b82f6",
  };

  const corFundoPorTipo = {
    sucesso: "#ecfdf5",
    erro: "#fef2f2",
    info: "#eff6ff",
  };

  const corBordaPorTipo = {
    sucesso: "#86efac",
    erro: "#fca5a5",
    info: "#93c5fd",
  };

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div
        style={{
          position: "fixed",
          top: "16px",
          right: "16px",
          zIndex: 9999,
          maxWidth: "340px",
          pointerEvents: "none",
        }}
      >
        <style>{`
          @media (max-width: 480px) {
            [data-toast-container] {
              max-width: calc(100vw - 32px) !important;
            }
          }
          @keyframes slideInDown {
            from {
              opacity: 0;
              transform: translateY(-16px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          @keyframes slideOutUp {
            from {
              opacity: 1;
              transform: translateY(0);
            }
            to {
              opacity: 0;
              transform: translateY(-16px);
            }
          }
          [data-toast-item] {
            animation: slideInDown 0.3s ease-out;
          }
          [data-toast-item].removendo {
            animation: slideOutUp 0.3s ease-in;
          }
        `}</style>
        <div data-toast-container>
          {toasts.map((toast) => (
            <div
              key={toast.id}
              data-toast-item
              className={toast.removendo ? "removendo" : ""}
              style={{
                marginBottom: "12px",
                backgroundColor: corFundoPorTipo[toast.tipo],
                border: `1px solid ${corBordaPorTipo[toast.tipo]}`,
                borderRadius: "12px",
                padding: "12px 16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "12px",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                position: "relative",
                pointerEvents: "auto",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "-6px",
                  right: "16px",
                  width: "0",
                  height: "0",
                  borderLeft: "6px solid transparent",
                  borderRight: "6px solid transparent",
                  borderBottom: `6px solid ${corBordaPorTipo[toast.tipo]}`,
                }}
              />
              <span
                style={{
                  color: corPorTipo[toast.tipo],
                  fontSize: "0.875rem",
                  fontWeight: "500",
                  lineHeight: "1.4",
                  flex: 1,
                  paddingRight: "4px",
                  wordWrap: "break-word",
                  overflowWrap: "break-word",
                }}
              >
                {toast.mensagem}
              </span>
              <button
                onClick={() => removerToast(toast.id)}
                style={{
                  background: "none",
                  border: "none",
                  color: corPorTipo[toast.tipo],
                  fontSize: "1.25rem",
                  cursor: "pointer",
                  padding: "0",
                  lineHeight: 1,
                  flexShrink: 0,
                }}
                aria-label="Fechar notificação"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextType {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast deve ser usado dentro de ToastProvider");
  }
  return context;
}
