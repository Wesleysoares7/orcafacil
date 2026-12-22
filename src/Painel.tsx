import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";
import { supabase } from "./supabase";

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

const moeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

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
  const digitos = o.telefone.replace(/\D/g, "");
  const telefone = digitos.length === 10 || digitos.length === 11
    ? `55${digitos}`
    : digitos;
  const manutencao = precisaManutencao(o)
    ? " Já está na hora da manutenção. Vamos agendar?"
    : "";
  const texto = `Olá, ${o.cliente}! Orçamento para ${o.servico}: ${moeda.format(o.valor)}. Veja os detalhes: ${linkOrcamento(o)}${manutencao}`;
  return `https://wa.me/${telefone}?text=${encodeURIComponent(texto)}`;
}

export default function Painel() {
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
    if (error) alert(error.message);
    else setLista(data);
  }

  useEffect(() => {
    void carregar();
    try {
      setChavePix(localStorage.getItem("chave_pix") ?? "");
      setRecebedorNome(localStorage.getItem("recebedor_nome") ?? "");
      setRecebedorCidade(localStorage.getItem("recebedor_cidade") ?? "PARNAIBA");
    } catch {
      alert("Não foi possível recuperar os dados salvos.");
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
      alert("Preencha todos os campos obrigatórios.");
      return;
    }
    setSalvando(true);
    const { error } = await supabase.from("orcamentos").insert(dados);
    if (error) {
      alert(error.message);
      setSalvando(false);
      return;
    }
    try {
      localStorage.setItem("chave_pix", dados.chave_pix);
      localStorage.setItem("recebedor_nome", dados.recebedor_nome);
      localStorage.setItem("recebedor_cidade", dados.recebedor_cidade);
    } catch {
      alert("Orçamento salvo, mas não foi possível guardar os dados.");
    }
    form.reset();
    setChavePix(dados.chave_pix);
    setRecebedorNome(dados.recebedor_nome);
    setRecebedorCidade(dados.recebedor_cidade);
    await carregar();
    setSalvando(false);
  }

  async function marcarPago(id: string) {
    const { error } = await supabase
      .from("orcamentos")
      .update({ status: "pago", pago_em: new Date().toISOString() })
      .eq("id", id);
    if (error) alert(error.message);
    await carregar();
  }

  async function copiarLink(o: Orcamento) {
    try {
      await navigator.clipboard.writeText(linkOrcamento(o));
    } catch {
      alert("Não foi possível copiar o link.");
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
    <main className="mx-auto max-w-md space-y-4 p-4">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Orçamentos</h1>
        <button onClick={() => supabase.auth.signOut()}>Sair</button>
      </div>

      <div>
        <p>Total em aberto: {moeda.format(totalAberto)}</p>
        <p>Total pago: {moeda.format(totalPago)}</p>
      </div>

      <form onSubmit={salvar} className="space-y-2">
        <input name="cliente" placeholder="Nome do cliente" aria-label="Nome do cliente" required />
        <input name="telefone" type="tel" placeholder="WhatsApp com DDD" aria-label="WhatsApp com DDD" required />
        <input name="servico" placeholder="Serviço" aria-label="Serviço" required />
        <input name="detalhes" placeholder="Detalhes (opcional)" aria-label="Detalhes (opcional)" />
        <input name="valor" type="number" min="0.01" step="0.01" placeholder="Valor (ex.: 250.00)" aria-label="Valor" required />
        <label>
          Prazo em dias
          <input name="prazo_dias" type="number" min="0" step="1" defaultValue="3" required />
        </label>
        <label>
          Válido até (opcional)
          <input name="valido_ate" type="date" />
        </label>
        <input name="chave_pix" placeholder="Sua chave Pix" aria-label="Sua chave Pix" value={chavePix} onChange={(e) => setChavePix(e.target.value)} required />
        <input name="recebedor_nome" placeholder="Nome do recebedor (máx. 25)" aria-label="Nome do recebedor" maxLength={25} value={recebedorNome} onChange={(e) => setRecebedorNome(e.target.value)} />
        <input name="recebedor_cidade" placeholder="Cidade (máx. 15)" aria-label="Cidade" maxLength={15} value={recebedorCidade} onChange={(e) => setRecebedorCidade(e.target.value)} />
        <button disabled={salvando}>Salvar orçamento</button>
      </form>

      {lista.map((o) => (
        <div key={o.id} className="rounded border border-gray-300 p-3">
          <p className="font-bold">
            {o.cliente} · {moeda.format(o.valor)}
          </p>
          <p>
            {o.servico} ({o.status})
          </p>
          {precisaManutencao(o) && (
            <p className="text-orange-600">Hora da manutenção</p>
          )}
          <div className="mt-2 flex flex-wrap gap-3">
            <button onClick={() => copiarLink(o)}>Copiar link</button>
            <a
              className="py-2 text-green-700 underline"
              href={linkWhatsApp(o)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Enviar no WhatsApp
            </a>
            <button onClick={carregar}>Atualizar</button>
            {o.status !== "pago" && (
              <button onClick={() => marcarPago(o.id)}>Marcar como pago</button>
            )}
          </div>
        </div>
      ))}
    </main>
  );
}
