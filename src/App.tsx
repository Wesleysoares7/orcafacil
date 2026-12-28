import type { Session } from "@supabase/supabase-js";
import { useState, useEffect, type FormEvent } from "react";
import { supabase } from "./supabase";
import { CampoTexto } from "./components/CampoTexto";
import { useToast } from "./components/ToastProvider";
import Login from "./Login";
import Painel from "./Painel";
import Publico from "./Publico";
import { Planos } from "./Planos";

export default function App() {
  const toast = useToast();
  const [sessao, setSessao] = useState<Session | null>(null);
  const [recuperandoSenha, setRecuperandoSenha] = useState(false);
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [salvandoSenha, setSalvandoSenha] = useState(false);
  const id = new URLSearchParams(location.search).get("o");
  const verPlanos = new URLSearchParams(location.search).get("planos") === "1";

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((evento, s) => {
      setSessao(s);
      if (evento === "PASSWORD_RECOVERY") setRecuperandoSenha(true);
      if (evento === "SIGNED_OUT") setRecuperandoSenha(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function salvarNovaSenha(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (novaSenha.length < 6) {
      toast.erro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (novaSenha !== confirmarSenha) {
      toast.erro("As duas senhas não coincidem.");
      return;
    }

    setSalvandoSenha(true);
    const { error } = await supabase.auth.updateUser({ password: novaSenha });
    setSalvandoSenha(false);
    if (error) {
      toast.erro(error.message);
      return;
    }
    setNovaSenha("");
    setConfirmarSenha("");
    setRecuperandoSenha(false);
    toast.sucesso("Senha atualizada com sucesso!");
  }

  if (recuperandoSenha) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem", background: "var(--bg-light)" }}>
        <div className="card" style={{ width: "100%", maxWidth: "420px", padding: "24px" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "1.5rem" }}>Redefinir senha</h1>
          <form onSubmit={salvarNovaSenha} style={{ display: "grid", gap: "1rem" }}>
            <CampoTexto label="Nova senha" type="password" autoComplete="new-password" value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} />
            <CampoTexto label="Confirmar nova senha" type="password" autoComplete="new-password" value={confirmarSenha} onChange={(e) => setConfirmarSenha(e.target.value)} />
            <button type="submit" disabled={salvandoSenha}>
              {salvandoSenha ? "Salvando..." : "Salvar nova senha"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  if (verPlanos) return <Planos />;
  if (id) return <Publico id={id} />;
  return sessao ? <Painel /> : <Login />;
}
