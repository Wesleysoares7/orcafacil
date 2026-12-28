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
    <div className="painel-menu-container" style={{ minHeight: "100vh", backgroundColor: "var(--bg-light)" }}>
      <style>{`
        .painel-shell { min-height: 100vh; background: var(--bg-light); }
        .painel-corpo { display: flex; min-height: calc(100vh - 60px); }
        .painel-conteudo { flex: 1; min-width: 0; }
      `}</style>
      <header className="painel-menu-topo painel-topo">
        <div className="painel-menu-marca painel-marca">
          <button
            type="button"
            className="painel-menu-hamburguer painel-hamburguer"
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
          <span className="painel-menu-mascote painel-mascote">
            <MascoteOrcaFacil escondendoSenha={false} />
          </span>
          <span>OrçaFácil</span>
        </div>
        <div className="painel-menu-usuario painel-usuario">
          <button
            type="button"
            onClick={alternarTema}
            aria-label={temaEscuro ? "Ativar tema claro" : "Ativar tema escuro"}
            title={temaEscuro ? "Tema claro" : "Tema escuro"}
            className="painel-menu-btn-tema"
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
            className="painel-menu-sino"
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
          <span className="painel-menu-avatar" title={emailUsuario}>
            {iniciaisUsuario}
          </span>
        </div>
      </header>
      <div className="painel-menu-corpo painel-corpo">
        {aberto && (
          <button
            type="button"
            className="painel-menu-backdrop painel-backdrop"
            aria-label="Fechar menu"
            onClick={() => setAberto(false)}
          />
        )}
        <aside
          id="painel-navegacao"
          className={`painel-menu-sidebar painel-sidebar${aberto ? " aberto" : ""}`}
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
