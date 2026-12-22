import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";

type Dados = {
  cliente: string;
  servico: string;
  detalhes: string | null;
  valor: number;
  prazo_dias: number;
  valido_ate: string | null;
  status: "enviado" | "aprovado" | "pago";
  chave_pix: string;
  recebedor_nome: string;
  recebedor_cidade: string;
  id: string;
};

const moeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function campo(id: string, conteudo: string | number): string {
  const str = String(conteudo);
  return `${id}${String(str.length).padStart(2, "0")}${str}`;
}

function normalizarNome(nome: string): string {
  if (!nome || typeof nome !== "string") return "PRESTADOR";
  return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "")
    .trim()
    .slice(0, 25) || "PRESTADOR";
}

function normalizarCidade(cidade: string): string {
  if (!cidade || typeof cidade !== "string") return "BRASIL";
  return cidade
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "")
    .trim()
    .slice(0, 15) || "BRASIL";
}

function normalizarTxid(txid: string): string {
  if (!txid || typeof txid !== "string") return "***";
  return txid
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase()
    .slice(0, 25) || "***";
}

function calcularCRC16CCITT(dados: string): string {
  const bytes = new TextEncoder().encode(dados);
  let crc = 0xffff;
  const polinomio = 0x1021;
  
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i] << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc << 1) & 0xffff;
      if (crc & 0x10000) crc ^= polinomio;
    }
  }
  
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function gerarPixCopiaECola({
  chave,
  valor,
  nome,
  cidade,
  txid,
}: {
  chave: string;
  valor: number | string;
  nome: string;
  cidade: string;
  txid: string;
}): string {
  const nomeLimpo = normalizarNome(nome);
  const cidadeLimpa = normalizarCidade(cidade);
  const txidLimpo = normalizarTxid(txid);
  
  const merchantAccount = campo("00", "br.gov.bcb.pix") + campo("01", chave.trim());
  
  const payload = 
    campo("00", "01") +
    campo("26", merchantAccount) +
    campo("52", "0000") +
    campo("53", "986") +
    campo("54", Number(valor).toFixed(2)) +
    campo("58", "BR") +
    campo("59", nomeLimpo) +
    campo("60", cidadeLimpa) +
    campo("62", campo("05", txidLimpo)) +
    "6304";
  
  const crc = calcularCRC16CCITT(payload);
  return payload + crc;
}

export default function Publico({ id }: { id: string }) {
  const [o, setO] = useState<Dados | null>(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [aprovando, setAprovando] = useState(false);
  const [pixCopiaECola, setPixCopiaECola] = useState("");

  const carregar = useCallback(async () => {
    const { data, error } = await supabase.rpc("ver_orcamento", { p_id: id });
    if (error) {
      setErro(error.message);
      setO(null);
    } else {
      setErro("");
      const orcamento = data?.[0] ?? null;
      setO(orcamento);
      if (orcamento?.status === "aprovado") {
        const txidGerado = gerarPixCopiaECola({
          chave: orcamento.chave_pix,
          valor: orcamento.valor,
          nome: orcamento.recebedor_nome || "",
          cidade: orcamento.recebedor_cidade || "PARNAIBA",
          txid: id.slice(0, 8),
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
    if (error) alert(error.message);
    await carregar();
    setAprovando(false);
  }

  async function copiarPix() {
    if (!o) return;
    try {
      await navigator.clipboard.writeText(o.chave_pix);
    } catch {
      alert("Não foi possível copiar a chave Pix.");
    }
  }

  async function copiarPixCopiaECola() {
    if (!pixCopiaECola) return;
    try {
      await navigator.clipboard.writeText(pixCopiaECola);
    } catch {
      alert("Não foi possível copiar o código Pix.");
    }
  }

  if (carregando) return <p style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Carregando orçamento.</p>;
  if (erro) return <p style={{ padding: '1rem', color: '#dc2626' }}>Erro ao carregar orçamento: {erro}</p>;
  if (!o) return <p style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Orçamento não encontrado.</p>;

  const agora = new Date();
  const hoje = [
    agora.getFullYear(),
    String(agora.getMonth() + 1).padStart(2, "0"),
    String(agora.getDate()).padStart(2, "0"),
  ].join("-");
  const vencido = o.status === "enviado" && !!o.valido_ate && o.valido_ate < hoje;

  const statusBadgeClass = {
    enviado: "badge-sent",
    aprovado: "badge-approved",
    pago: "badge-paid",
  }[o.status];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', backgroundColor: 'var(--bg-light)' }}>
      <div className="card" style={{ maxWidth: '460px', width: '100%', backgroundColor: 'white', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)', padding: '24px' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
          Olá, {o.cliente}
        </h1>
        
        <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{o.servico}</p>
        
        {o.detalhes && (
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
            {o.detalhes}
          </p>
        )}

        <div style={{ backgroundColor: 'var(--bg-light)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem', textAlign: 'center' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
            Valor
          </p>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>
            {moeda.format(o.valor)}
          </p>
        </div>

        <div style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <p className="text-muted" style={{ marginBottom: '0.5rem' }}>
            Prazo: <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{o.prazo_dias} dias</span>
          </p>
          {o.valido_ate && (
            <p className="text-muted">
              Válido até: <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{o.valido_ate.split("-").reverse().join("/")}</span>
            </p>
          )}
        </div>

        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Status:</span>
          <span className={`badge ${statusBadgeClass}`}>
            {o.status}
          </span>
        </div>

        {vencido && (
          <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', borderRadius: '0.5rem', padding: '0.75rem', marginBottom: '1rem', color: '#dc2626', fontSize: '0.875rem' }}>
            Este orçamento venceu.
          </div>
        )}

        {o.status === "enviado" && (
          <button className="button-primary" onClick={aprovar} disabled={vencido || aprovando} style={{ marginBottom: '1rem', width: '100%' }}>
            {aprovando ? "Aprovando..." : "Aprovar orçamento"}
          </button>
        )}

        {o.status === "aprovado" && (
          <div style={{ marginBottom: '1rem' }}>
            <p style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
              Pague pelo Pix:
            </p>
            <div className="pix-code" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px', fontFamily: 'monospace', fontSize: '12px', wordBreak: 'break-all', overflowWrap: 'anywhere', marginBottom: '0.75rem', color: 'var(--text-primary)', lineHeight: '1.5' }}>
              {pixCopiaECola}
            </div>
            <button className="button-primary" onClick={copiarPixCopiaECola} style={{ marginBottom: '1rem', width: '100%' }}>
              Copiar Pix Copia e Cola
            </button>

            <div className="pix-block" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px' }}>
              <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                Chave Pix avulsa:
              </p>
              <p style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-primary)', wordBreak: 'break-all', overflowWrap: 'anywhere', marginBottom: '0.75rem' }}>
                {o.chave_pix}
              </p>
              <button className="button-primary" onClick={copiarPix} style={{ width: '100%' }}>
                Copiar chave Pix
              </button>
            </div>
          </div>
        )}

        {o.status === "pago" && (
          <div style={{ backgroundColor: '#ecfdf5', border: '1px solid #86efac', borderRadius: '0.5rem', padding: '1rem', textAlign: 'center', color: 'var(--status-paid)', fontWeight: '500' }}>
            ✓ Pagamento confirmado. Obrigado!
          </div>
        )}
      </div>
    </div>
  );
}
