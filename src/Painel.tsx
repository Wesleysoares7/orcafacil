import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";
import { supabase } from "./supabase";
import { CampoTexto } from "./components/CampoTexto";
import { StatusBadge } from "./components/StatusBadge";
import { useToast } from "./components/ToastProvider";
import { formatarMoeda, normalizarTelefoneWhatsApp } from "./utils/formato";

type Orcamento = {
  id: string;
  cliente: string;
  telefone: string;
  servico: string;
  valor: number;
  status: "enviado" | "aprovado" | "pago";
  pago_em: string | null;
  recebedor_nome: string;
  recebedor_cidade: string;
};

function precisaManutencao(o: Orcamento) {
  if (!o.pago_em) return false;
  const limite = new Date();
  limite.setMonth(limite.getMonth() - 6);
  return new Date(o.pago_em) < limite;
}

function linkOrcamento(o: Orcamento) {
  return `${window.location.origin}/?o=${o.id}`;
}

function linkWhatsApp(o: Orcamento) {
  const telefone = normalizarTelefoneWhatsApp(o.telefone);
  const manutencao = precisaManutencao(o)
    ? " Já está na hora da manutenção. Vamos agendar?"
    : "";
  const texto = `Olá, ${o.cliente}! Orçamento para ${o.servico}: ${formatarMoeda(o.valor)}. Veja os detalhes: ${linkOrcamento(o)}${manutencao}`;
  return `https://wa.me/${telefone}?text=${encodeURIComponent(texto)}`;
}

export default function Painel() {
  const toast = useToast();
  const [lista, setLista] = useState<Orcamento[]>([]);
  const [chavePix, setChavePix] = useState("");
  const [recebedorNome, setRecebedorNome] = useState("");
  const [recebedorCidade, setRecebedorCidade] = useState("PARNAIBA");
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    const { data, error } = await supabase
      .from("orcamentos")
      .select("*")
      .order("criado_em", { ascending: false });
    if (error) toast.erro(error.message);
    else setLista(data);
  }

  useEffect(() => {
    void carregar();
    try {
      setChavePix(localStorage.getItem("chave_pix") ?? "");
      setRecebedorNome(localStorage.getItem("recebedor_nome") ?? "");
      setRecebedorCidade(localStorage.getItem("recebedor_cidade") ?? "PARNAIBA");
    } catch {
      toast.erro("Não foi possível recuperar os dados salvos.");
    }
  }, []);

  async function salvar(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const campos = new FormData(form);
    const dados = {
      cliente: String(campos.get("cliente") ?? "").trim(),
      telefone: String(campos.get("telefone") ?? "").trim(),
      servico: String(campos.get("servico") ?? "").trim(),
      detalhes: String(campos.get("detalhes") ?? "").trim() || null,
      valor: Number(campos.get("valor")),
      prazo_dias: Number(campos.get("prazo_dias")),
      valido_ate: String(campos.get("valido_ate") ?? "") || null,
      chave_pix: chavePix.trim(),
      recebedor_nome: recebedorNome.trim(),
      recebedor_cidade: recebedorCidade.trim(),
    };
    if (!dados.cliente || !dados.telefone || !dados.servico || !dados.chave_pix) {
      toast.erro("Preencha todos os campos obrigatórios.");
      return;
    }
    setSalvando(true);
    const { error } = await supabase.from("orcamentos").insert(dados);
    if (error) {
      toast.erro(error.message);
      setSalvando(false);
      return;
    }
    try {
      localStorage.setItem("chave_pix", dados.chave_pix);
      localStorage.setItem("recebedor_nome", dados.recebedor_nome);
      localStorage.setItem("recebedor_cidade", dados.recebedor_cidade);
    } catch {
      toast.erro("Orçamento salvo, mas não foi possível guardar os dados.");
    }
    form.reset();
    setChavePix(dados.chave_pix);
    setRecebedorNome(dados.recebedor_nome);
    setRecebedorCidade(dados.recebedor_cidade);
    toast.sucesso("Orçamento criado com sucesso!");
    await carregar();
    setSalvando(false);
  }

  async function marcarPago(id: string) {
    const { error } = await supabase
      .from("orcamentos")
      .update({ status: "pago", pago_em: new Date().toISOString() })
      .eq("id", id);
    if (error) {
      toast.erro(error.message);
    } else {
      toast.sucesso("Orçamento marcado como pago!");
    }
    await carregar();
  }

  async function copiarLink(o: Orcamento) {
    try {
      await navigator.clipboard.writeText(linkOrcamento(o));
      toast.sucesso("Link copiado para a área de transferência!");
    } catch {
      toast.erro("Não foi possível copiar o link.");
    }
  }

  const totalAberto = lista.reduce(
    (total, o) => total + (o.status === "enviado" || o.status === "aprovado" ? Number(o.valor) : 0),
    0,
  );
  const totalPago = lista.reduce(
    (total, o) => total + (o.status === "pago" ? Number(o.valor) : 0),
    0,
  );

  return (
    <main style={{ minHeight: '100vh', backgroundColor: 'var(--bg-light)', padding: '1rem' }}>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Orçamentos</h1>
          <button onClick={() => supabase.auth.signOut()} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
            Sair
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <div className="card" style={{ textAlign: 'center', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px' }}>
            <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Em aberto
            </p>
            <p style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>
              {formatarMoeda(totalAberto)}
            </p>
          </div>
          <div className="card" style={{ textAlign: 'center', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px' }}>
            <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Pago
            </p>
            <p style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--status-paid)' }}>
              {formatarMoeda(totalPago)}
            </p>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '2rem', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
            Novo orçamento
          </h2>
          <form onSubmit={salvar} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', alignItems: 'start' }}>
            <CampoTexto label="Cliente" name="cliente" placeholder="Nome do cliente" aria-label="Nome do cliente" required />
            <CampoTexto label="WhatsApp" name="telefone" type="tel" placeholder="WhatsApp com DDD" aria-label="WhatsApp com DDD" required />
            <CampoTexto label="Serviço" name="servico" placeholder="Serviço" aria-label="Serviço" required />
            <CampoTexto label="Detalhes" name="detalhes" placeholder="Detalhes (opcional)" aria-label="Detalhes (opcional)" />
            <CampoTexto label="Valor" name="valor" type="number" min="0.01" step="0.01" placeholder="Valor (ex.: 250.00)" aria-label="Valor" required />
            <CampoTexto label="Prazo em dias" name="prazo_dias" type="number" min="0" step="1" defaultValue="3" required />
            <CampoTexto label="Válido até" name="valido_ate" type="date" />
            <CampoTexto label="Chave Pix" name="chave_pix" placeholder="Sua chave Pix" aria-label="Sua chave Pix" value={chavePix} onChange={(e) => setChavePix(e.target.value)} required />
            <CampoTexto label="Recebedor" name="recebedor_nome" placeholder="Nome do recebedor (máx. 25)" aria-label="Nome do recebedor" maxLength={25} value={recebedorNome} onChange={(e) => setRecebedorNome(e.target.value)} />
            <CampoTexto label="Cidade" name="recebedor_cidade" placeholder="Cidade (máx. 15)" aria-label="Cidade" maxLength={15} value={recebedorCidade} onChange={(e) => setRecebedorCidade(e.target.value)} />
            <button disabled={salvando} style={{ gridColumn: '1 / -1' }} className="button-primary">
              {salvando ? "Salvando..." : "Salvar orçamento"}
            </button>
          </form>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
          {lista.map((o) => (
            <div key={o.id} className="card" style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px' }}>
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div>
                    <p style={{ fontWeight: '700', fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                      {o.cliente}
                    </p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                      {o.servico}
                    </p>
                  </div>
                  <StatusBadge status={o.status} style={{ whiteSpace: 'nowrap' }} />
                </div>
                <p style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--accent-primary)', marginTop: '0.75rem' }}>
                  {formatarMoeda(o.valor)}
                </p>
              </div>

              {precisaManutencao(o) && (
                <div style={{ backgroundColor: '#fef3c7', border: '1px solid #fcd34d', borderRadius: '0.25rem', padding: '0.5rem', marginBottom: '1rem', fontSize: '0.875rem', color: '#92400e' }}>
                  ⚠ Hora da manutenção
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.5rem' }}>
                <button className="button-secondary" onClick={() => copiarLink(o)} style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}>
                  Copiar link
                </button>
                <a
                  style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem', backgroundColor: 'var(--status-approved)', color: 'white', borderRadius: '0.375rem', textAlign: 'center', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  href={linkWhatsApp(o)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Enviar no WhatsApp
                </a>
                <button onClick={() => carregar()} style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }} className="button-secondary">
                  Atualizar
                </button>
                {o.status !== "pago" && (
                  <button onClick={() => marcarPago(o.id)} style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }} className="button-secondary">
                    Marcar como pago
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
