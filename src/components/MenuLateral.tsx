import { useState, type ReactNode } from "react";
import { MascoteOrcaFacil } from "./MascoteOrcaFacil";

export type AbaPainel =
  | "orcamentos"
  | "clientes"
  | "relatorios"
  | "configuracoes"
  | "master";

type Props = {
  abaAtiva: AbaPainel;
  aoSelecionar: (aba: AbaPainel) => void;
  aoSair: () => void;
  iniciaisUsuario?: string;
  emailUsuario?: string;
  ehAdmin?: boolean;
  children: ReactNode;
};

const itens: { aba: AbaPainel; titulo: string; icone: ReactNode }[] = [
  {
    aba: "orcamentos",
    titulo: "Orçamentos",
    icone: (
      <>
        <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" />
        <path d="M9 8h6M9 12h6" />
      </>
    ),
  },
  {
    aba: "clientes",
    titulo: "Clientes",
    icone: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 4v2" />
      </>
    ),
  },
  {
    aba: "relatorios",
    titulo: "Relatórios",
    icone: (
      <>
        <path d="M4 20h16M6 17v-5M12 17V4M18 17V9" />
      </>
    ),
  },
  {
    aba: "configuracoes",
    titulo: "Configurações",
    icone: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path
          d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.86 3.22-.08-.02a1.7 1.7 0 0 0-1.8.65l-.05.07h-3.72l-.03-.08a1.7 1.7 0 0 0-1.6-1.02c-.65 0-1.23.4-1.5 1l-.03.1H5.4l-.05-.08a1.7 1.7 0 0 0-1.8-.64l-.08.02-1.86-3.22.06-.06A1.7 1.7 0 0 0 2 15l-.04-.08v-3.72L2 11.1a1.7 1.7 0 0 0-.34-1.88l-.06-.06 1.86-3.22.08.02a1.7 1.7 0 0 0 1.8-.65l.05-.07h3.72l.03.08a1.7 1.7 0 0 0 3.1 0l.03-.08H16l.05.08a1.7 1.7 0 0 0 1.8.64l.08-.02 1.86 3.22-.06.06a1.7 1.7 0 0 0-.34 1.88l.04.1v3.72Z"
          transform="translate(1 0)"
        />
      </>
    ),
  },
];

export function MenuLateral({
  abaAtiva,
  aoSelecionar,
  aoSair,
  iniciaisUsuario = "OF",
  emailUsuario,
  ehAdmin = false,
  children,
}: Props) {
  const [aberto, setAberto] = useState(false);
  const [temaEscuro, setTemaEscuro] = useState(
    document.documentElement.getAttribute("data-theme") === "dark",
  );

  function selecionar(aba: AbaPainel) {
    aoSelecionar(aba);
    setAberto(false);
  }

  function alternarTema() {
    const novoTema = temaEscuro ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", novoTema);
    localStorage.setItem("orcafacil_tema", novoTema);
    setTemaEscuro(!temaEscuro);
  }

  return (
    <div className="painel-shell">
      <style>{`
        .painel-shell { min-height: 100vh; background: var(--bg-light); }
        .painel-topo { height: 60px; background: var(--surface); border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; padding: 0 24px; position: relative; z-index: 20; }
        .painel-marca, .painel-usuario { display: flex; align-items: center; gap: 12px; }
        .painel-marca { font-size: 18px; font-weight: 700; color: var(--text-primary); }
        .painel-mascote { width: 34px; height: 30px; position: relative; }
        .painel-mascote svg { position: absolute; top: 0; left: 0; transform: scale(.55); transform-origin: top left; }
        .painel-sino { color: var(--text-secondary); }
        .painel-avatar { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: #1d4ed8; color: #fff; font-size: 13px; font-weight: 700; }
        .painel-corpo { display: flex; min-height: calc(100vh - 60px); }
        .painel-sidebar { width: 232px; flex: 0 0 232px; min-height: calc(100vh - 60px); border-right: 1px solid var(--border); background: var(--surface); display: flex; flex-direction: column; justify-content: space-between; padding: 24px 12px; }
        .painel-menu-rotulo { color: var(--text-secondary); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; margin: 0 12px 10px; }
        .painel-shell .painel-menu-item { display: flex; align-items: center; gap: 12px; width: 100%; padding: 11px 12px; border: 0; border-left: 3px solid transparent; border-radius: 6px; background: transparent; color: var(--text-secondary); box-shadow: none; text-align: left; font-size: 14px; }
        .painel-shell .painel-menu-item:hover { background: var(--surface-soft); box-shadow: none; }
        .painel-shell .painel-menu-item.ativo { background: #eff6ff; border-left-color: #1d4ed8; color: #1d4ed8; }
        html[data-theme="dark"] .painel-shell .painel-menu-item.ativo { background: var(--surface-soft); border-left-color: #3b82f6; color: #60a5fa; }
        .painel-conteudo { flex: 1; min-width: 0; }
        .painel-shell .painel-hamburguer { display: none; background: transparent; color: var(--border-input); box-shadow: none; padding: 6px; }
        .painel-backdrop { display: none; }
        .painel-botao-tema { width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; border-radius: 8px; border: 1px solid var(--border-input); background: var(--surface-soft); cursor: pointer; }
        .painel-botao-tema:hover { opacity: 0.7; }
        @media (max-width: 768px) {
          .painel-topo { padding: 0 16px; }
          .painel-shell .painel-hamburguer { display: inline-flex; }
          .painel-marca { gap: 8px; }
          .painel-sidebar { position: fixed; top: 60px; bottom: 0; left: 0; z-index: 30; min-height: 0; transform: translateX(-100%); visibility: hidden; transition: transform .2s ease, visibility .2s; }
          .painel-sidebar.aberto { transform: translateX(0); visibility: visible; }
          .painel-shell .painel-backdrop { display: block; position: fixed; inset: 60px 0 0; z-index: 25; background: rgba(15, 23, 42, .5); border: 0; border-radius: 0; box-shadow: none; }
        }
      `}</style>
      <header className="painel-topo">
        <div className="painel-marca">
          <button
            type="button"
            className="painel-hamburguer"
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={aberto}
            aria-controls="painel-navegacao"
            onClick={() => setAberto(!aberto)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path
                d={aberto ? "M6 6l12 12M18 6 6 18" : "M3 6h18M3 12h18M3 18h18"}
              />
            </svg>
          </button>
          <span className="painel-mascote">
            <MascoteOrcaFacil escondendoSenha={false} />
          </span>
          <span>OrçaFácil</span>
        </div>
        <div className="painel-usuario">
          <button
            type="button"
            onClick={alternarTema}
            aria-label={temaEscuro ? "Ativar tema claro" : "Ativar tema escuro"}
            title={temaEscuro ? "Tema claro" : "Tema escuro"}
            style={{
              width: "36px",
              height: "36px",
              padding: 0,
              flexShrink: 0,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "8px",
              border: "1px solid var(--border-input)",
              background: "var(--surface-soft)",
              color: temaEscuro ? "#fbbf24" : "#334155",
              cursor: "pointer",
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              style={{
                display: "block",
                width: "20px",
                height: "20px",
                flexShrink: 0,
              }}
            >
              {temaEscuro ? (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <line x1="12" y1="2" x2="12" y2="4" />
                  <line x1="12" y1="20" x2="12" y2="22" />
                  <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
                  <line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
                  <line x1="2" y1="12" x2="4" y2="12" />
                  <line x1="20" y1="12" x2="22" y2="12" />
                  <line x1="4.93" y1="19.07" x2="6.34" y2="17.66" />
                  <line x1="17.66" y1="6.34" x2="19.07" y2="4.93" />
                </>
              ) : (
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              )}
            </svg>
          </button>

          <svg
            className="painel-sino"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
          </svg>
          <span className="painel-avatar" title={emailUsuario}>
            {iniciaisUsuario}
          </span>
        </div>
      </header>
      <div className="painel-corpo">
        {aberto && (
          <button
            type="button"
            className="painel-backdrop"
            aria-label="Fechar menu"
            onClick={() => setAberto(false)}
          />
        )}
        <aside
          id="painel-navegacao"
          className={`painel-sidebar${aberto ? " aberto" : ""}`}
        >
          <nav aria-label="Navegação do painel">
            <p className="painel-menu-rotulo">Operação</p>
            {itens.map((item) => (
              <button
                type="button"
                key={item.aba}
                className={`painel-menu-item${abaAtiva === item.aba ? " ativo" : ""}`}
                aria-current={abaAtiva === item.aba ? "page" : undefined}
                onClick={() => selecionar(item.aba)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {item.icone}
                </svg>
                {item.titulo}
              </button>
            ))}
            {ehAdmin && (
              <>
                <p className="painel-menu-rotulo" style={{ marginTop: "1rem" }}>Administração</p>
                <button
                  type="button"
                  className={`painel-menu-item${abaAtiva === "master" ? " ativo" : ""}`}
                  aria-current={abaAtiva === "master" ? "page" : undefined}
                  onClick={() => selecionar("master")}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="1" />
                    <circle cx="19" cy="12" r="1" />
                    <circle cx="5" cy="12" r="1" />
                  </svg>
                  Master
                </button>
              </>
            )}
          </nav>
          <div>
            <p className="painel-menu-rotulo">Conta</p>
            <button
              type="button"
              className="painel-menu-item"
              onClick={() => {
                setAberto(false);
                aoSair();
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M10 17v3H4V4h6v3M14 8l4 4-4 4M8 12h10" />
              </svg>
              Sair
            </button>
          </div>
        </aside>
        <div className="painel-conteudo">{children}</div>
      </div>
    </div>
  );
}
