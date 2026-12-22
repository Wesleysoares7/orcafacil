import { useState } from "react";
import { supabase } from "./supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  async function autenticar(novo: boolean) {
    const dados = { email, password: senha };
    const { error } = novo
      ? await supabase.auth.signUp(dados)
      : await supabase.auth.signInWithPassword(dados);
    if (error) alert(error.message);
  }

  async function entrarComGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) alert(error.message);
  }

  return (
    <main className="mx-auto max-w-sm space-y-3 p-4">
      <h1 className="text-2xl font-bold">OrçaFácil</h1>
      <input
        type="email"
        placeholder="E-mail"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="Senha (mín. 6)"
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
      />
      <div className="flex gap-2">
        <button onClick={() => autenticar(false)}>Entrar</button>
        <button onClick={() => autenticar(true)}>Criar conta</button>
        <button onClick={entrarComGoogle}>Entrar com Google</button>
      </div>
    </main>
  );
}
