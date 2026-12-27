import { useState, type ReactNode } from "react";
import { MascoteOrcaFacil } from "./MascoteOrcaFacil";

export type AbaPainel = "orcamentos" | "clientes" | "relatorios" | "configuracoes";

type Props = {
  abaAtiva: AbaPainel;
  aoSelecionar: (aba: AbaPainel) => void;
  aoSair: () => void;
  iniciaisUsuario?: string;
  emailUsuario?: string;
  children: ReactNode;
};

const itens: { aba: AbaPainel; titulo: string; icone: ReactNode }[] = [
  { aba: "orcamentos", titulo: "Orçamentos", icone: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6" /></> },
  { aba: "clientes", titulo: "Clientes", icone: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 4v2" /></> },
  { aba: "relatorios", titulo: "Relatórios", icone: <><path d="M4 20h16M6 17v-5M12 17V4M18 17V9" /></> },
  { aba: "configuracoes", titulo: "Configurações", icone: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.86 3.22-.08-.02a1.7 1.7 0 0 0-1.8.65l-.05.07h-3.72l-.03-.08a1.7 1.7 0 0 0-1.6-1.02c-.65 0-1.23.4-1.5 1l-.03.1H5.4l-.05-.08a1.7 1.7 0 0 0-1.8-.64l-.08.02-1.86-3.22.06-.06A1.7 1.7 0 0 0 2 15l-.04-.08v-3.72L2 11.1a1.7 1.7 0 0 0-.34-1.88l-.06-.06 1.86-3.22.08.02a1.7 1.7 0 0 0 1.8-.65l.05-.07h3.72l.03.08a1.7 1.7 0 0 0 3.1 0l.03-.08H16l.05.08a1.7 1.7 0 0 0 1.8.64l.08-.02 1.86 3.22-.06.06a1.7 1.7 0 0 0-.34 1.88l.04.1v3.72Z" transform="translate(1 0)" /></> },
];

export function MenuLateral({ abaAtiva, aoSelecionar, aoSair, iniciaisUsuario = "OF", emailUsuario, children }: Props) {
  const [aberto, setAberto] = useState(false);

  function selecionar(aba: AbaPainel) {
    aoSelecionar(aba);
    setAberto(false);
  }

  return (
    <div className="painel-shell">
      <style>{`
        .painel-shell { min-height: 100vh; background: #f8fafc; }
        .painel-topo { height: 60px; background: #fff; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; position: relative; z-index: 20; }
        .painel-marca, .painel-usuario { display: flex; align-items: center; gap: 12px; }
        .painel-marca { font-size: 18px; font-weight: 700; color: #0f172a; }
        .painel-mascote { width: 34px; height: 30px; position: relative; }
        .painel-mascote svg { position: absolute; top: 0; left: 0; transform: scale(.55); transform-origin: top left; }
        .painel-sino { color: #64748b; }
        .painel-avatar { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: #1d4ed8; color: #fff; font-size: 13px; font-weight: 700; }
        .painel-corpo { display: flex; min-height: calc(100vh - 60px); }
        .painel-sidebar { width: 232px; flex: 0 0 232px; min-height: calc(100vh - 60px); border-right: 1px solid #e2e8f0; background: #fff; display: flex; flex-direction: column; justify-content: space-between; padding: 24px 12px; }
        .painel-menu-rotulo { color: #94a3b8; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; margin: 0 12px 10px; }
        .painel-shell .painel-menu-item { display: flex; align-items: center; gap: 12px; width: 100%; padding: 11px 12px; border: 0; border-left: 3px solid transparent; border-radius: 6px; background: transparent; color: #475569; box-shadow: none; text-align: left; font-size: 14px; }
        .painel-shell .painel-menu-item:hover { background: #f8fafc; box-shadow: none; }
        .painel-shell .painel-menu-item.ativo { background: #eff6ff; border-left-color: #1d4ed8; color: #1d4ed8; }
        .painel-conteudo { flex: 1; min-width: 0; }
        .painel-shell .painel-hamburguer { display: none; background: transparent; color: #334155; box-shadow: none; padding: 6px; }
        .painel-backdrop { display: none; }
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
          <button type="button" className="painel-hamburguer" aria-label={aberto ? "Fechar menu" : "Abrir menu"} aria-expanded={aberto} aria-controls="painel-navegacao" onClick={() => setAberto(!aberto)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d={aberto ? "M6 6l12 12M18 6 6 18" : "M3 6h18M3 12h18M3 18h18"} /></svg>
          </button>
          <span className="painel-mascote"><MascoteOrcaFacil escondendoSenha={false} /></span>
          <span>OrçaFácil</span>
        </div>
        <div className="painel-usuario">
          <svg className="painel-sino" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>
          <span className="painel-avatar" title={emailUsuario}>{iniciaisUsuario}</span>
        </div>
      </header>
      <div className="painel-corpo">
        {aberto && <button type="button" className="painel-backdrop" aria-label="Fechar menu" onClick={() => setAberto(false)} />}
        <aside id="painel-navegacao" className={`painel-sidebar${aberto ? " aberto" : ""}`}>
          <nav aria-label="Navegação do painel">
            <p className="painel-menu-rotulo">Operação</p>
            {itens.map((item) => (
              <button type="button" key={item.aba} className={`painel-menu-item${abaAtiva === item.aba ? " ativo" : ""}`} aria-current={abaAtiva === item.aba ? "page" : undefined} onClick={() => selecionar(item.aba)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{item.icone}</svg>
                {item.titulo}
              </button>
            ))}
          </nav>
          <div>
            <p className="painel-menu-rotulo">Conta</p>
            <button type="button" className="painel-menu-item" onClick={() => { setAberto(false); aoSair(); }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 17v3H4V4h6v3M14 8l4 4-4 4M8 12h10" /></svg>
              Sair
            </button>
          </div>
        </aside>
        <div className="painel-conteudo">{children}</div>
      </div>
    </div>
  );
}
