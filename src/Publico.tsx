import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";
import { StatusBadge } from "./components/StatusBadge";
import { useToast } from "./components/ToastProvider";
import { formatarMoeda, gerarPixCopiaECola } from "./utils/formato";
import type { StatusOrcamento, ItemOrcamento } from "./types/dominio";
import "./Publico.css";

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
  recebedor_endereco: string;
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

  const baixarPDF = () => {
    const codigoCurto = String(o?.id ?? id ?? "")
      .slice(0, 8)
      .toUpperCase();
    const tituloOriginal = document.title;
    document.title = `Orcamento-${codigoCurto}`;
    window.print();
    document.title = tituloOriginal;
  };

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
        Carregando orçamento...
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
    <div className="orcamento-documento">
      <div className="orcamento-container">
        <div className="orcamento-acoes">
          <button
            type="button"
            className="button-primary"
            onClick={baixarPDF}
            style={{ flex: 1 }}
          >
            📥 Baixar PDF
          </button>
          {o.status === "enviado" && (
            <button
              type="button"
              className="button-primary"
              onClick={aprovar}
              disabled={vencido || aprovando}
              style={{ flex: 1 }}
            >
              {aprovando ? "Aprovando..." : "✓ Aprovar orçamento"}
            </button>
          )}
        </div>

        <div className="orcamento-cabecalho">
          <div>
            <h1>{o.recebedor_nome}</h1>
            {o.recebedor_endereco && <p>{o.recebedor_endereco}</p>}
            <p>{o.recebedor_cidade}</p>
            <div className="orcamento-codigo">{codigoCurto}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "11pt", fontWeight: "bold", color: "#001f3f", marginBottom: "4px" }}>ORÇAMENTO</div>
            <div style={{ fontSize: "10pt", color: "#001f3f" }}>Código: {codigoCurto}</div>
            {o.valido_ate && (
              <div style={{ fontSize: "10pt", color: "#001f3f" }}>Válido até: {o.valido_ate.split("-").reverse().join("/")}</div>
            )}
            <div style={{ fontSize: "10pt", color: "#001f3f", marginTop: "4px" }}>
              <StatusBadge status={o.status} />
            </div>
          </div>
        </div>

        <div className="orcamento-info">
          <div className="orcamento-info-item">
            <span className="orcamento-info-label">Cliente</span>
            <p className="orcamento-info-valor">{o.cliente}</p>
          </div>
          <div className="orcamento-info-item">
            <span className="orcamento-info-label">Serviço</span>
            <p className="orcamento-info-valor">{o.servico}</p>
          </div>
          <div className="orcamento-info-item">
            <span className="orcamento-info-label">Prazo</span>
            <p className="orcamento-info-valor">{o.prazo_dias} dias</p>
          </div>
        </div>

        {o.detalhes && (
          <div className="orcamento-observacoes">{o.detalhes}</div>
        )}

        {Array.isArray(o.itens) && o.itens.length > 0 && (
          <div className="orcamento-tabela-wrapper">
            <table className="orcamento-tabela">
              <thead>
                <tr>
                  <th>Nº</th>
                  <th>Descrição</th>
                  <th>Qtd</th>
                  <th>Valor Unitário</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {o.itens.map((item, idx) => (
                  <tr key={idx}>
                    <td>{String(idx + 1).padStart(2, "0")}</td>
                    <td>{item.descricao}</td>
                    <td>{item.quantidade}</td>
                    <td>{formatarMoeda(item.valor_unitario)}</td>
                    <td>
                      {formatarMoeda(item.quantidade * item.valor_unitario)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="orcamento-total">
          <div />
          <div className="orcamento-total-bloco">
            <p className="orcamento-total-label">Total Geral</p>
            <p className="orcamento-total-valor">{formatarMoeda(o.valor)}</p>
          </div>
        </div>

        {vencido && (
          <div className="orcamento-alerta">
            ⏰ Este orçamento venceu.
          </div>
        )}

        {o.status === "aprovado" && (
          <div className="orcamento-pix">
            <div>
              <p className="orcamento-pix-titulo">Pague pelo Pix:</p>
              <div className="orcamento-pix-codigo">{pixCopiaECola}</div>
              <button
                type="button"
                className="button-primary"
                onClick={copiarPixCopiaECola}
                style={{ width: "100%" }}
              >
                Copiar Pix Copia e Cola
              </button>
            </div>

            <div className="orcamento-pix-bloco">
              <span className="orcamento-info-label">Chave Pix avulsa:</span>
              <p className="orcamento-pix-chave">{o.chave_pix}</p>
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
          <div className="orcamento-pago">
            <div className="orcamento-pago-box">
              ✓ Pagamento confirmado. Obrigado!
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
