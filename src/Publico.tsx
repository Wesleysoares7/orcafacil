import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";
import { StatusBadge } from "./components/StatusBadge";
import { useToast } from "./components/ToastProvider";
import { formatarMoeda, gerarPixCopiaECola } from "./utils/formato";
import type { StatusOrcamento, ItemOrcamento } from "./types/dominio";

type Dados = {
  cliente: string;
  servico: string;
  detalhes: string | null;
  valor: number;
  prazo_dias: number;
  valido_ate: string | null;
  status: StatusOrcamento;
  chave_pix: string;
  recebedor_nome: string;
  recebedor_cidade: string;
  id?: string;
  itens?: ItemOrcamento[] | null;
};

export default function Publico({ id }: { id: string }) {
  const toast = useToast();
  const [o, setO] = useState<Dados | null>(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [aprovando, setAprovando] = useState(false);
  const [pixCopiaECola, setPixCopiaECola] = useState("");

  const carregar = useCallback(async () => {
    if (!id) {
      setErro("Identificador do orçamento não informado.");
      setO(null);
      setCarregando(false);
      return;
    }

    const { data, error } = await supabase.rpc("ver_orcamento", { p_id: id });
    if (error) {
      setErro(error.message);
      setO(null);
    } else {
      setErro("");
      const orcamento = data?.[0] ?? null;
      setO(orcamento);
      if (orcamento?.status === "aprovado") {
        const codigoBase = String(orcamento.id ?? id ?? "");
        const txidGerado = gerarPixCopiaECola({
          chave: orcamento.chave_pix,
          valor: orcamento.valor,
          nome: orcamento.recebedor_nome || "",
          cidade: orcamento.recebedor_cidade || "PARNAIBA",
          txid: codigoBase.slice(0, 8),
        });
        setPixCopiaECola(txidGerado);
      }
    }
    setCarregando(false);
  }, [id]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function aprovar() {
    setAprovando(true);
    const { error } = await supabase.rpc("aprovar_orcamento", { p_id: id });
    if (error) {
      toast.erro(error.message);
    } else {
      toast.sucesso("Orçamento aprovado!");
    }
    await carregar();
    setAprovando(false);
  }

  async function copiarPix() {
    if (!o) return;
    try {
      await navigator.clipboard.writeText(o.chave_pix);
      toast.sucesso("Chave Pix copiada!");
    } catch {
      toast.erro("Não foi possível copiar a chave Pix.");
    }
  }

  async function copiarPixCopiaECola() {
    if (!pixCopiaECola) return;
    try {
      await navigator.clipboard.writeText(pixCopiaECola);
      toast.sucesso("Pix Copia e Cola copiado!");
    } catch {
      toast.erro("Não foi possível copiar o código Pix.");
    }
  }

  if (carregando)
    return (
      <p style={{ padding: "1rem", color: "var(--text-secondary)" }}>
        Carregando orçamento.
      </p>
    );
  if (erro)
    return (
      <p style={{ padding: "1rem", color: "#dc2626" }}>
        Erro ao carregar orçamento: {erro}
      </p>
    );
  if (!o)
    return (
      <p style={{ padding: "1rem", color: "var(--text-secondary)" }}>
        Orçamento não encontrado.
      </p>
    );

  const agora = new Date();
  const hoje = [
    agora.getFullYear(),
    String(agora.getMonth() + 1).padStart(2, "0"),
    String(agora.getDate()).padStart(2, "0"),
  ].join("-");
  const vencido =
    o.status === "enviado" && !!o.valido_ate && o.valido_ate < hoje;
  const codigoCurto = String(o.id ?? id ?? "")
    .slice(0, 8)
    .toUpperCase();

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        backgroundColor: "var(--bg-light)",
      }}
    >
      <div
        className="card"
        style={{
          maxWidth: "var(--max-width-card, 680px)",
          width: "100%",
          backgroundColor: "white",
          borderRadius: "14px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #1e3a8a, #2563eb)",
            color: "white",
            padding: "24px",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: "bold",
              marginBottom: "0.25rem",
              margin: 0,
            }}
          >
            {o.recebedor_nome}
          </h1>
          <p style={{ fontSize: "0.875rem", margin: 0, opacity: 0.9 }}>
            {o.recebedor_cidade}
          </p>
        </div>

        <div
          style={{
            padding: "24px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "1.5rem",
          }}
        >
          <div>
            <p
              style={{
                fontSize: "0.75rem",
                color: "var(--text-secondary)",
                textTransform: "uppercase",
                marginBottom: "0.5rem",
                fontWeight: "600",
              }}
            >
              Cliente
            </p>
            <p
              style={{
                fontSize: "1rem",
                fontWeight: "600",
                color: "var(--text-primary)",
                margin: 0,
              }}
            >
              {o.cliente}
            </p>
          </div>
          <div>
            <p
              style={{
                fontSize: "0.75rem",
                color: "var(--text-secondary)",
                textTransform: "uppercase",
                marginBottom: "0.5rem",
                fontWeight: "600",
              }}
            >
              Serviço
            </p>
            <p
              style={{
                fontSize: "1rem",
                fontWeight: "600",
                color: "var(--text-primary)",
                margin: 0,
              }}
            >
              {o.servico}
            </p>
          </div>
          <div>
            <p
              style={{
                fontSize: "0.75rem",
                color: "var(--text-secondary)",
                textTransform: "uppercase",
                marginBottom: "0.5rem",
                fontWeight: "600",
              }}
            >
              Prazo
            </p>
            <p
              style={{
                fontSize: "1rem",
                fontWeight: "600",
                color: "var(--text-primary)",
                margin: 0,
              }}
            >
              {o.prazo_dias} dias
            </p>
          </div>
          {o.valido_ate && (
            <div>
              <p
                style={{
                  fontSize: "0.75rem",
                  color: "var(--text-secondary)",
                  textTransform: "uppercase",
                  marginBottom: "0.5rem",
                  fontWeight: "600",
                }}
              >
                Válido até
              </p>
              <p
                style={{
                  fontSize: "1rem",
                  fontWeight: "600",
                  color: "var(--text-primary)",
                  margin: 0,
                }}
              >
                {o.valido_ate.split("-").reverse().join("/")}
              </p>
            </div>
          )}
          <div>
            <p
              style={{
                fontSize: "0.75rem",
                color: "var(--text-secondary)",
                textTransform: "uppercase",
                marginBottom: "0.5rem",
                fontWeight: "600",
              }}
            >
              Código
            </p>
            <p
              style={{
                fontSize: "1rem",
                fontWeight: "600",
                color: "var(--text-primary)",
                margin: 0,
              }}
            >
              {codigoCurto}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <StatusBadge status={o.status} />
          </div>
        </div>

        {o.detalhes && (
          <div style={{ padding: "0 24px", marginBottom: "1rem" }}>
            <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
              {o.detalhes}
            </p>
          </div>
        )}

        {Array.isArray(o.itens) && o.itens.length > 0 && (
          <div
            style={{
              padding: "0 24px",
              marginBottom: "1.5rem",
              overflowX: "auto",
              borderTop: "1px solid #e2e8f0",
              paddingTop: "1.5rem",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "0.875rem",
              }}
            >
              <thead>
                <tr style={{ borderBottom: "2px solid #e2e8f0" }}>
                  <th
                    style={{
                      textAlign: "left",
                      padding: "0.75rem 0",
                      fontSize: "0.75rem",
                      fontWeight: "600",
                      color: "var(--text-secondary)",
                      textTransform: "uppercase",
                    }}
                  >
                    Nº
                  </th>
                  <th
                    style={{
                      textAlign: "left",
                      padding: "0.75rem 0.75rem",
                      fontSize: "0.75rem",
                      fontWeight: "600",
                      color: "var(--text-secondary)",
                      textTransform: "uppercase",
                    }}
                  >
                    Descrição
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "0.75rem 0.75rem",
                      fontSize: "0.75rem",
                      fontWeight: "600",
                      color: "var(--text-secondary)",
                      textTransform: "uppercase",
                    }}
                  >
                    Qtd
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "0.75rem 0.75rem",
                      fontSize: "0.75rem",
                      fontWeight: "600",
                      color: "var(--text-secondary)",
                      textTransform: "uppercase",
                    }}
                  >
                    Valor
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "0.75rem 0",
                      fontSize: "0.75rem",
                      fontWeight: "600",
                      color: "var(--text-secondary)",
                      textTransform: "uppercase",
                    }}
                  >
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {o.itens.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td
                      style={{
                        padding: "0.75rem 0",
                        color: "var(--text-primary)",
                        fontWeight: "500",
                      }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </td>
                    <td
                      style={{
                        padding: "0.75rem 0.75rem",
                        color: "var(--text-primary)",
                      }}
                    >
                      {item.descricao}
                    </td>
                    <td
                      style={{
                        padding: "0.75rem 0.75rem",
                        color: "var(--text-primary)",
                        textAlign: "right",
                      }}
                    >
                      {item.quantidade}
                    </td>
                    <td
                      style={{
                        padding: "0.75rem 0.75rem",
                        color: "var(--text-primary)",
                        textAlign: "right",
                      }}
                    >
                      {formatarMoeda(item.valor_unitario)}
                    </td>
                    <td
                      style={{
                        padding: "0.75rem 0",
                        color: "var(--text-primary)",
                        textAlign: "right",
                        fontWeight: "600",
                      }}
                    >
                      {formatarMoeda(item.quantidade * item.valor_unitario)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div
          style={{
            padding: "0 24px 24px 24px",
            display: "grid",
            gridTemplateColumns: "1fr auto",
            gap: "2rem",
            borderTop: "1px solid #e2e8f0",
            paddingTop: "1.5rem",
          }}
        >
          <div />
          <div
            style={{
              background: "#1d4ed8",
              color: "#ffffff",
              borderRadius: "10px",
              padding: "12px 18px",
              textAlign: "right",
              minWidth: "fit-content",
            }}
          >
            <p
              style={{
                fontSize: "0.75rem",
                textTransform: "uppercase",
                margin: "0 0 0.5rem 0",
                opacity: 0.9,
                fontWeight: "500",
              }}
            >
              Total Geral
            </p>
            <p style={{ fontSize: "1.75rem", fontWeight: "bold", margin: 0 }}>
              {formatarMoeda(o.valor)}
            </p>
          </div>
        </div>

        {vencido && (
          <div
            style={{
              backgroundColor: "#fee2e2",
              border: "1px solid #fca5a5",
              margin: "0 24px 1rem 24px",
              borderRadius: "0.5rem",
              padding: "0.75rem",
              color: "#dc2626",
              fontSize: "0.875rem",
            }}
          >
            Este orçamento venceu.
          </div>
        )}

        {o.status === "enviado" && (
          <div style={{ padding: "0 24px 24px 24px" }}>
            <button
              type="button"
              className="button-primary"
              onClick={aprovar}
              disabled={vencido || aprovando}
              style={{ width: "100%" }}
            >
              {aprovando ? "Aprovando..." : "Aprovar orçamento"}
            </button>
          </div>
        )}

        {o.status === "aprovado" && (
          <div
            style={{
              padding: "0 24px 24px 24px",
              display: "grid",
              gap: "1rem",
            }}
          >
            <div>
              <p
                style={{
                  fontSize: "0.875rem",
                  fontWeight: "600",
                  marginBottom: "0.75rem",
                  color: "var(--text-primary)",
                }}
              >
                Pague pelo Pix:
              </p>
              <div
                className="pix-code"
                style={{
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  padding: "12px",
                  fontFamily: "monospace",
                  fontSize: "12px",
                  wordBreak: "break-all",
                  overflowWrap: "anywhere",
                  marginBottom: "0.75rem",
                  color: "var(--text-primary)",
                  lineHeight: "1.5",
                }}
              >
                {pixCopiaECola}
              </div>
              <button
                type="button"
                className="button-primary"
                onClick={copiarPixCopiaECola}
                style={{ marginBottom: "1rem", width: "100%" }}
              >
                Copiar Pix Copia e Cola
              </button>
            </div>

            <div
              className="pix-block"
              style={{
                backgroundColor: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                padding: "12px",
              }}
            >
              <p
                style={{
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  color: "var(--text-secondary)",
                  marginBottom: "0.5rem",
                  fontWeight: "600",
                }}
              >
                Chave Pix avulsa:
              </p>
              <p
                style={{
                  fontSize: "0.875rem",
                  fontWeight: "600",
                  color: "var(--text-primary)",
                  wordBreak: "break-all",
                  overflowWrap: "anywhere",
                  marginBottom: "0.75rem",
                }}
              >
                {o.chave_pix}
              </p>
              <button
                type="button"
                className="button-primary"
                onClick={copiarPix}
                style={{ width: "100%" }}
              >
                Copiar chave Pix
              </button>
            </div>
          </div>
        )}

        {o.status === "pago" && (
          <div style={{ padding: "0 24px 24px 24px" }}>
            <div
              style={{
                backgroundColor: "#ecfdf5",
                border: "1px solid #86efac",
                borderRadius: "0.5rem",
                padding: "1rem",
                textAlign: "center",
                color: "var(--status-paid)",
                fontWeight: "500",
              }}
            >
              ✓ Pagamento confirmado. Obrigado!
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
