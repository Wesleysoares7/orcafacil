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

  if (carregando) return <p className="p-4">Carregando orçamento.</p>;
  if (erro) return <p className="p-4">Erro ao carregar orçamento: {erro}</p>;
  if (!o) return <p className="p-4">Orçamento não encontrado.</p>;

  const agora = new Date();
  const hoje = [
    agora.getFullYear(),
    String(agora.getMonth() + 1).padStart(2, "0"),
    String(agora.getDate()).padStart(2, "0"),
  ].join("-");
  const vencido = o.status === "enviado" && !!o.valido_ate && o.valido_ate < hoje;

  return (
    <main className="mx-auto max-w-sm space-y-3 p-4">
      <h1 className="text-2xl font-bold">Olá, {o.cliente}</h1>
      <p>{o.servico}</p>
      {o.detalhes && <p>{o.detalhes}</p>}
      <p className="text-3xl">{moeda.format(o.valor)}</p>
      <p>Prazo: {o.prazo_dias} dias</p>
      {o.valido_ate && <p>Válido até: {o.valido_ate.split("-").reverse().join("/")}</p>}
      <p>Status: {o.status}</p>
      {vencido && <p>Este orçamento venceu.</p>}
      {o.status === "enviado" && (
        <button onClick={aprovar} disabled={vencido || aprovando}>
          Aprovar orçamento
        </button>
      )}
      {o.status === "aprovado" && (
        <div>
          <p>Aprovado! Pague pelo Pix:</p>
          <input type="text" readOnly value={pixCopiaECola} className="w-full border p-2 mb-2 font-mono text-sm" />
          <button onClick={copiarPixCopiaECola}>Copiar Pix Copia e Cola</button>
          <p className="mt-3">Ou use a chave avulsa: <b>{o.chave_pix}</b></p>
          <button onClick={copiarPix}>Copiar chave Pix</button>
        </div>
      )}
      {o.status === "pago" && <p>Pagamento confirmado. Obrigado!</p>}
    </main>
  );
}
