import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type Dados = {
  cliente: string;
  servico: string;
  valor: number;
  status: string;
  chave_pix: string;
};

export default function Publico({ id }: { id: string }) {
  const [o, setO] = useState<Dados | null>(null);

  async function carregar() {
    const { data } = await supabase.rpc("ver_orcamento", { p_id: id });
    setO(data?.[0] ?? null);
  }

  useEffect(() => {
    carregar();
  }, []);

  async function aprovar() {
    const { error } = await supabase.rpc("aprovar_orcamento", { p_id: id });
    if (error) alert(error.message);
    carregar();
  }

  if (!o) return <p className="p-4">Carregando ou orçamento não encontrado.</p>;

  return (
    <main className="mx-auto max-w-sm space-y-3 p-4">
      <h1 className="text-2xl font-bold">Olá, {o.cliente}</h1>
      <p>{o.servico}</p>
      <p className="text-3xl">R$ {o.valor.toFixed(2)}</p>
      {o.status === "enviado" && (
        <button onClick={aprovar}>Aprovar orçamento</button>
      )}
      {o.status === "aprovado" && (
        <p>
          Aprovado! Pague pelo Pix: <b>{o.chave_pix}</b>
        </p>
      )}
      {o.status === "pago" && <p>Pagamento confirmado. Obrigado!</p>}
    </main>
  );
}
