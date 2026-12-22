import type { Session } from "@supabase/supabase-js";
import { useState, useEffect } from "react";
import Login from "./login";
import Painel from "./painel";
import Publico from "./publico";
import { supabase } from "./supabase";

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
