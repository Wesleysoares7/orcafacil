import type { Session } from "@supabase/supabase-js";
import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import Login from "./Login";
import Painel from "./Painel";
import Publico from "./Publico";

export default function App() {
  const [sessao, setSessao] = useState<Session | null>(null);
  const id = new URLSearchParams(location.search).get("o");

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_evento, s) =>
      setSessao(s),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  if (id) return <Publico id={id} />;
  return sessao ? <Painel /> : <Login />;
}
