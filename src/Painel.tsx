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
};

const campos = [
  ["cliente", "Nome do cliente"],
  ["telefone", "WhatsApp com DDD"],
  ["servico", "Serviço"],
  ["valor", "Valor (ex.: 250.00)"],
  ["chave_pix", "Sua chave Pix"],
];

function precisaManutencao(o: Orcamento) {
  if (!o.pago_em) return false;
  const limite = new Date();
  limite.setMonth(limite.getMonth() - 6);
  return new Date(o.pago_em) < limite;
}

function linkWhatsApp(o: Orcamento) {
  const link = `${location.origin}/?o=${o.id}`;
  const texto = precisaManutencao(o)
    ? `Olá, ${o.cliente}! Já está na hora da manutenção. Vamos agendar?`
    : `Olá, ${o.cliente}! Veja seu orçamento: ${link}`;
  return `https://wa.me/55${o.telefone.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;
}

export default function Painel() {
  const [lista, setLista] = useState<Orcamento[]>([]);

  async function carregar() {
    const { data, error } = await supabase
      .from("orcamentos")
      .select("*")
      .order("criado_em", { ascending: false });
    if (error) alert(error.message);
    else setLista(data);
  }

  useEffect(() => {
    carregar();
  }, []);

  async function salvar(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const dados = Object.fromEntries(new FormData(form));
    const { error } = await supabase.from("orcamentos").insert(dados);
    if (error) return alert(error.message);
    form.reset();
    carregar();
  }

  async function marcarPago(id: string) {
    const { error } = await supabase
      .from("orcamentos")
      .update({ status: "pago", pago_em: new Date().toISOString() })
      .eq("id", id);
    if (error) alert(error.message);
    carregar();
  }

  return (
    <main className="mx-auto max-w-md space-y-4 p-4">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Orçamentos</h1>
        <button onClick={() => supabase.auth.signOut()}>Sair</button>
      </div>

      <form onSubmit={salvar} className="space-y-2">
        {campos.map(([nome, rotulo]) => (
          <input
            key={nome}
            name={nome}
            placeholder={rotulo}
            type={nome === "valor" ? "number" : "text"}
            step="0.01"
            required
          />
        ))}
        <button>Salvar orçamento</button>
      </form>

      {lista.map((o) => (
        <div key={o.id} className="rounded border border-gray-300 p-3">
          <p className="font-bold">
            {o.cliente} · R$ {o.valor.toFixed(2)}
          </p>
          <p>
            {o.servico} ({o.status})
          </p>
          {precisaManutencao(o) && (
            <p className="text-orange-600">Hora da manutenção</p>
          )}
          <div className="mt-2 flex gap-3">
            <a
              className="py-2 text-green-700 underline"
              href={linkWhatsApp(o)}
              target="_blank"
            >
              WhatsApp
            </a>
            <button onClick={carregar}>Atualizar</button>
            {o.status !== "pago" && (
              <button onClick={() => marcarPago(o.id)}>Marcar pago</button>
            )}
          </div>
        </div>
      ))}
    </main>
  );
}
