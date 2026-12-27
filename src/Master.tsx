import { useEffect, useState, type CSSProperties } from "react";
import { supabase } from "./supabase";
import { useToast } from "./components/ToastProvider";
import { PLANOS_DIAS } from "./config";
import type { UsuarioMaster as Usuario } from "./types/dominio";

export function Master() {
  const toast = useToast();
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState<
    "todos" | "trial" | "ativo" | "vencido"
  >("todos");
  const [pagina, setPagina] = useState(1);
  const porPagina = 10;
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [carregando, setCarregando] = useState(false);
  const [liberandoId, setLiberandoId] = useState<string | null>(null);

  async function carregarUsuarios() {
    setCarregando(true);
    const { data, error } = await supabase.rpc("listar_usuarios_master", {
      p_busca: busca,
      p_status: filtroStatus,
      p_pagina: pagina,
      p_por_pagina: porPagina,
    });
    if (error) {
      toast.erro("Erro ao carregar usuários.");
      setCarregando(false);
      return;
    }
    setUsuarios(data || []);
    setTotalRegistros(Number(data?.[0]?.total_registros ?? 0));
    setCarregando(false);
  }

  useEffect(() => {
    let ativo = true;
    const fetchData = async () => {
      if (ativo) {
        await carregarUsuarios();
      }
    };
    void fetchData();
    return () => {
      ativo = false;
    };
  }, [busca, filtroStatus, pagina]);

  async function liberarAcesso(userId: string, dias: number) {
    setLiberandoId(userId);
    const { error } = await supabase.rpc("liberar_acesso_master", {
      p_user_id: userId,
      p_dias: dias,
    });
    if (error) {
      toast.erro("Erro ao liberar acesso.");
    } else {
      toast.sucesso(`Acesso liberado por ${dias} dias!`);
      await carregarUsuarios();
    }
    setLiberandoId(null);
  }

  const totalPaginas = Math.max(1, Math.ceil(totalRegistros / porPagina));

  const statusCores: Record<Usuario["status_acesso"], CSSProperties> = {
    trial: { background: "#fbbf24", color: "#000000" },
    ativo: { background: "#22c55e", color: "#ffffff" },
    vencido: { background: "#ef4444", color: "#ffffff" },
  };

  const statusLabels: Record<Usuario["status_acesso"], string> = {
    trial: "Em teste",
    ativo: "Ativo",
    vencido: "Vencido",
  };

  return (
    <main style={{ padding: "24px", backgroundColor: "var(--bg-light)" }}>
      <style>{`
        .master-container { max-width: 1200px; margin: 0 auto; }
        .master-titulo { font-size: 1.875rem; font-weight: 700; color: var(--text-primary); margin-bottom: 1.5rem; }
        .master-filtros { display: flex; gap: 12px; margin-bottom: 1.5rem; flex-wrap: wrap; align-items: flex-end; }
        .master-search { flex: 1; min-width: 200px; }
        .master-search input { width: 100%; padding: 8px 12px; border: 1px solid var(--border-input); border-radius: 6px; background: var(--surface); color: var(--text-primary); font-size: 0.875rem; }
        .master-search input::placeholder { color: var(--text-secondary); }
        .master-pills { display: flex; gap: 8px; flex-wrap: wrap; }
        .master-pill { padding: 6px 12px; border: 1px solid var(--border); border-radius: 999px; background: var(--surface-soft); color: var(--text-secondary); cursor: pointer; font-size: 0.875rem; transition: all 0.2s; }
        .master-pill:hover { background: var(--border); }
        .master-pill.ativo { background: #1d4ed8; color: #fff; border-color: #1d4ed8; }
        .master-clear { padding: 6px 12px; border: 1px solid var(--border-input); border-radius: 6px; background: var(--surface-soft); color: var(--text-secondary); cursor: pointer; font-size: 0.875rem; }
        .master-lista { display: grid; gap: 12px; margin-bottom: 1.5rem; }
        .master-item-desktop { display: none; }
        .master-item-mobile { display: grid; gap: 8px; padding: 12px; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; }
        @media (min-width: 769px) {
          .master-item-desktop { display: grid; grid-template-columns: 1.4fr auto auto auto auto auto; gap: 12px; align-items: center; padding: 12px; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; }
          .master-item-mobile { display: none; }
        }
        .master-email { font-weight: 500; color: var(--text-primary); }
        .master-badge { padding: 4px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: 600; }
        .master-data { font-size: 0.875rem; color: var(--text-secondary); }
        .master-orcamentos { font-size: 0.875rem; color: var(--text-secondary); }
        .master-acoes { display: flex; gap: 8px; flex-wrap: wrap; }
        @media (max-width: 768px) {
          .master-acoes { width: 100%; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
        }
        .master-btn { padding: 6px 12px; border: 1px solid var(--border-input); border-radius: 6px; background: var(--surface-soft); color: var(--text-secondary); cursor: pointer; font-size: 0.75rem; transition: all 0.2s; }
        .master-btn:hover { background: var(--border); }
        .master-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .master-paginacao { display: flex; gap: 12px; justify-content: center; align-items: center; flex-wrap: wrap; margin-top: 2rem; }
        .master-paginacao-btn { padding: 8px 16px; border: 1px solid var(--border-input); border-radius: 6px; background: var(--surface-soft); color: var(--text-secondary); cursor: pointer; font-size: 0.875rem; }
        .master-paginacao-btn:hover { background: var(--border); }
        .master-paginacao-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .master-paginacao-info { color: var(--text-secondary); font-size: 0.875rem; white-space: nowrap; }
        .master-loading { text-align: center; padding: 24px; color: var(--text-secondary); }
      `}</style>

      <div className="master-container">
        <h1 className="master-titulo">Master</h1>

        <div className="master-filtros">
          <div className="master-search">
            <input
              type="search"
              placeholder="Buscar por e-mail..."
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value);
                setPagina(1);
              }}
            />
          </div>
          <div className="master-pills">
            {["todos", "trial", "ativo", "vencido"].map((status) => (
              <button
                key={status}
                type="button"
                className={`master-pill${filtroStatus === status ? " ativo" : ""}`}
                aria-pressed={filtroStatus === status}
                onClick={() => {
                  setFiltroStatus(
                    status as "todos" | "trial" | "ativo" | "vencido",
                  );
                  setPagina(1);
                }}
              >
                {status === "todos" && "Todos"}
                {status === "trial" && "Em teste"}
                {status === "ativo" && "Ativos"}
                {status === "vencido" && "Vencidos"}
              </button>
            ))}
          </div>
          {(busca || filtroStatus !== "todos") && (
            <button
              type="button"
              className="master-clear"
              onClick={() => {
                setBusca("");
                setFiltroStatus("todos");
                setPagina(1);
              }}
            >
              Limpar filtros
            </button>
          )}
        </div>

        {carregando ? (
          <div className="master-loading">Carregando usuários...</div>
        ) : usuarios.length === 0 ? (
          <div className="master-loading">Nenhum usuário encontrado.</div>
        ) : (
          <>
            <div className="master-lista">
              {usuarios.map((u) => (
                <div key={u.user_id}>
                  <div className="master-item-desktop">
                    <div className="master-email">{u.email}</div>
                    <div>
                      <span
                        className="master-badge"
                        style={statusCores[u.status_acesso]}
                      >
                        {statusLabels[u.status_acesso]}
                      </span>
                    </div>
                    <div className="master-data">
                      {new Date(u.criado_em).toLocaleDateString("pt-BR")}
                    </div>
                    <div className="master-data">
                      {u.status_acesso === "trial" && u.trial_ate
                        ? new Date(u.trial_ate).toLocaleDateString("pt-BR")
                        : u.status_acesso === "ativo" && u.ativo_ate
                          ? new Date(u.ativo_ate).toLocaleDateString("pt-BR")
                          : "—"}
                    </div>
                    <div className="master-orcamentos">
                      {u.total_orcamentos}
                    </div>
                    <div className="master-acoes">
                      {PLANOS_DIAS.map((dias) => (
                        <button
                          key={dias}
                          type="button"
                          className="master-btn"
                          disabled={liberandoId === u.user_id}
                          onClick={() => liberarAcesso(u.user_id, dias)}
                        >
                          {liberandoId === u.user_id ? "..." : `+${dias}d`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="master-item-mobile">
                    <div className="master-email">{u.email}</div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span
                        className="master-badge"
                        style={statusCores[u.status_acesso]}
                      >
                        {statusLabels[u.status_acesso]}
                      </span>
                      <span className="master-data">
                        {u.total_orcamentos} orç.
                      </span>
                    </div>
                    <div className="master-data">
                      Cadastro:{" "}
                      {new Date(u.criado_em).toLocaleDateString("pt-BR")}
                    </div>
                    <div className="master-data">
                      {u.status_acesso === "trial" && u.trial_ate
                        ? `Teste até: ${new Date(u.trial_ate).toLocaleDateString("pt-BR")}`
                        : u.status_acesso === "ativo" && u.ativo_ate
                          ? `Vence: ${new Date(u.ativo_ate).toLocaleDateString("pt-BR")}`
                          : u.status_acesso === "vencido"
                            ? "Acesso vencido"
                            : ""}
                    </div>
                    <div className="master-acoes">
                      {PLANOS_DIAS.map((dias) => (
                        <button
                          key={dias}
                          type="button"
                          className="master-btn"
                          disabled={liberandoId === u.user_id}
                          onClick={() => liberarAcesso(u.user_id, dias)}
                        >
                          {liberandoId === u.user_id ? "..." : `+${dias} dias`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="master-paginacao">
              <button
                type="button"
                className="master-paginacao-btn"
                disabled={pagina === 1}
                onClick={() => setPagina(Math.max(1, pagina - 1))}
              >
                Anterior
              </button>
              <span className="master-paginacao-info">
                Página {pagina} de {totalPaginas} • {totalRegistros} cadastro
                {totalRegistros !== 1 ? "s" : ""}
              </span>
              <button
                type="button"
                className="master-paginacao-btn"
                disabled={pagina === totalPaginas}
                onClick={() => setPagina(Math.min(totalPaginas, pagina + 1))}
              >
                Próxima
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
