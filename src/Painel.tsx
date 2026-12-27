import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";
import { supabase } from "./supabase";
import { CampoTexto } from "./components/CampoTexto";
import { MenuLateral, type AbaPainel } from "./components/MenuLateral";
import { StatusBadge } from "./components/StatusBadge";
import { useToast } from "./components/ToastProvider";
import { formatarMoeda, normalizarTelefoneWhatsApp } from "./utils/formato";

type Orcamento = {
  id: string;
  cliente: string;
  telefone: string;
  servico: string;
  valor: number;
  status: "enviado" | "aprovado" | "pago";
  criado_em: string;
  pago_em: string | null;
  recebedor_nome: string;
  recebedor_cidade: string;
};

function precisaManutencao(o: Orcamento) {
  if (!o.pago_em) return false;
  const limite = new Date();
  limite.setMonth(limite.getMonth() - 6);
  return new Date(o.pago_em) < limite;
}

function linkOrcamento(o: Orcamento) {
  return `${window.location.origin}/?o=${o.id}`;
}

function linkWhatsApp(o: Orcamento) {
  const telefone = normalizarTelefoneWhatsApp(o.telefone);
  const manutencao = precisaManutencao(o)
    ? " Já está na hora da manutenção. Vamos agendar?"
    : "";
  const texto = `Olá, ${o.cliente}! Orçamento para ${o.servico}: ${formatarMoeda(o.valor)}. Veja os detalhes: ${linkOrcamento(o)}${manutencao}`;
  return `https://wa.me/${telefone}?text=${encodeURIComponent(texto)}`;
}

const ITENS_POR_PAGINA = 8;

export default function Painel() {
  const toast = useToast();
  const [abaAtiva, setAbaAtiva] = useState<AbaPainel>("orcamentos");
  const [emailUsuario, setEmailUsuario] = useState("");
  const [lista, setLista] = useState<Orcamento[]>([]);
  const [chavePix, setChavePix] = useState("");
  const [recebedorNome, setRecebedorNome] = useState("");
  const [recebedorCidade, setRecebedorCidade] = useState("PARNAIBA");
  const [salvando, setSalvando] = useState(false);
  const [modalNovoAberto, setModalNovoAberto] = useState(false);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [buscaCliente, setBuscaCliente] = useState("");
  const [filtroStatus, setFiltroStatus] = useState<
    "todos" | "enviado" | "aprovado" | "pago"
  >("todos");

  async function carregar() {
    const { data, error } = await supabase
      .from("orcamentos")
      .select("*")
      .order("criado_em", { ascending: false });
    if (error) toast.erro(error.message);
    else {
      setLista(data);
      setPaginaAtual(1);
    }
  }

  useEffect(() => {
    void carregar();
    void supabase.auth.getUser().then(({ data, error }) => {
      if (error) toast.erro(error.message);
      else setEmailUsuario(data.user?.email ?? "");
    });
    try {
      setChavePix(localStorage.getItem("chave_pix") ?? "");
      setRecebedorNome(localStorage.getItem("recebedor_nome") ?? "");
      setRecebedorCidade(
        localStorage.getItem("recebedor_cidade") ?? "PARNAIBA",
      );
    } catch {
      toast.erro("Não foi possível recuperar os dados salvos.");
    }
  }, []);

  useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setModalNovoAberto(false);
      }
    }
    if (modalNovoAberto) {
      window.addEventListener("keydown", handleEscape);
      return () => window.removeEventListener("keydown", handleEscape);
    }
  }, [modalNovoAberto]);

  useEffect(() => {
    const totalPaginas = Math.max(
      1,
      Math.ceil(lista.length / ITENS_POR_PAGINA),
    );
    if (paginaAtual > totalPaginas) {
      setPaginaAtual(totalPaginas);
    }
  }, [lista.length, paginaAtual]);

  async function salvar(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const campos = new FormData(form);
    const dados = {
      cliente: String(campos.get("cliente") ?? "").trim(),
      telefone: String(campos.get("telefone") ?? "").trim(),
      servico: String(campos.get("servico") ?? "").trim(),
      detalhes: String(campos.get("detalhes") ?? "").trim() || null,
      valor: Number(campos.get("valor")),
      prazo_dias: Number(campos.get("prazo_dias")),
      valido_ate: String(campos.get("valido_ate") ?? "") || null,
      chave_pix: chavePix.trim(),
      recebedor_nome: recebedorNome.trim(),
      recebedor_cidade: recebedorCidade.trim(),
    };
    if (
      !dados.cliente ||
      !dados.telefone ||
      !dados.servico ||
      !dados.chave_pix
    ) {
      toast.erro("Preencha todos os campos obrigatórios.");
      return;
    }
    setSalvando(true);
    const { error } = await supabase.from("orcamentos").insert(dados);
    if (error) {
      toast.erro(error.message);
      setSalvando(false);
      return;
    }
    try {
      localStorage.setItem("chave_pix", dados.chave_pix);
      localStorage.setItem("recebedor_nome", dados.recebedor_nome);
      localStorage.setItem("recebedor_cidade", dados.recebedor_cidade);
    } catch {
      toast.erro("Orçamento salvo, mas não foi possível guardar os dados.");
    }
    form.reset();
    setChavePix(dados.chave_pix);
    setRecebedorNome(dados.recebedor_nome);
    setRecebedorCidade(dados.recebedor_cidade);
    toast.sucesso("Orçamento criado com sucesso!");
    setModalNovoAberto(false);
    await carregar();
    setSalvando(false);
  }

  async function marcarPago(id: string) {
    const { error } = await supabase
      .from("orcamentos")
      .update({ status: "pago", pago_em: new Date().toISOString() })
      .eq("id", id);
    if (error) {
      toast.erro(error.message);
    } else {
      toast.sucesso("Orçamento marcado como pago!");
    }
    await carregar();
  }

  async function copiarLink(o: Orcamento) {
    try {
      await navigator.clipboard.writeText(linkOrcamento(o));
      toast.sucesso("Link copiado para a área de transferência!");
    } catch {
      toast.erro("Não foi possível copiar o link.");
    }
  }

  function salvarConfiguracoes(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const campos = new FormData(e.currentTarget);
    const pix = String(campos.get("chave_pix") ?? "").trim();
    const nome = String(campos.get("recebedor_nome") ?? "").trim();
    const cidade = String(campos.get("recebedor_cidade") ?? "").trim();
    try {
      localStorage.setItem("chave_pix", pix);
      localStorage.setItem("recebedor_nome", nome);
      localStorage.setItem("recebedor_cidade", cidade);
      setChavePix(pix);
      setRecebedorNome(nome);
      setRecebedorCidade(cidade);
      toast.sucesso("Configurações salvas com sucesso!");
    } catch {
      toast.erro("Não foi possível salvar as configurações.");
    }
  }

  function normalizarTexto(texto: string): string {
    return texto
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  const totalAberto = lista.reduce(
    (total, o) =>
      total +
      (o.status === "enviado" || o.status === "aprovado" ? Number(o.valor) : 0),
    0,
  );
  const totalPago = lista.reduce(
    (total, o) => total + (o.status === "pago" ? Number(o.valor) : 0),
    0,
  );
  const totalAprovado = lista.reduce(
    (total, o) => total + (o.status === "aprovado" ? Number(o.valor) : 0),
    0,
  );
  const aprovados = lista.filter(
    (o) => o.status === "aprovado" || o.status === "pago",
  );
  const hoje = new Date().toDateString();
  const orcamentosHoje = lista.filter(
    (o) => new Date(o.criado_em).toDateString() === hoje,
  );
  const aprovadosHoje = orcamentosHoje.reduce(
    (total, o) =>
      total +
      (o.status === "aprovado" || o.status === "pago" ? Number(o.valor) : 0),
    0,
  );

  const termo = normalizarTexto(buscaCliente);
  const orcamentosFiltrados = lista.filter((item) => {
    const passaFiltroStatus =
      filtroStatus === "todos" || item.status === filtroStatus;
    const passaFiltroCliente =
      !termo || normalizarTexto(item.cliente).includes(termo);
    return passaFiltroStatus && passaFiltroCliente;
  });
  const clientes = new Map<
    string,
    { nome: string; telefone: string; quantidade: number; total: number }
  >();
  for (const o of lista) {
    const telefone = normalizarTelefoneWhatsApp(o.telefone);
    const chave = telefone || `sem-telefone-${o.id}`;
    const cliente = clientes.get(chave);
    if (cliente) {
      cliente.quantidade += 1;
      cliente.total += Number(o.valor);
    } else {
      clientes.set(chave, {
        nome: o.cliente,
        telefone: o.telefone,
        quantidade: 1,
        total: Number(o.valor),
      });
    }
  }
  const iniciaisUsuario =
    emailUsuario.split("@")[0].slice(0, 2).toUpperCase() || "OF";

  return (
    <MenuLateral
      abaAtiva={abaAtiva}
      aoSelecionar={setAbaAtiva}
      aoSair={() => {
        void supabase.auth.signOut();
      }}
      iniciaisUsuario={iniciaisUsuario}
      emailUsuario={emailUsuario}
    >
      <main
        style={{
          minHeight: "calc(100vh - 60px)",
          backgroundColor: "var(--bg-light)",
          padding: "1rem",
        }}
      >
        <style>{`
        .painel-resumo { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; margin-bottom: 2rem; }
        .painel-resumo-card { border: 1px solid var(--border); border-radius: 12px; padding: 20px; }
        .painel-resumo-rotulo { font-size: .875rem; color: var(--text-secondary); margin-bottom: .5rem; }
        .painel-resumo-valor { font-size: 1.5rem; font-weight: 700; color: var(--text-primary); overflow-wrap: anywhere; }
        @media (max-width: 768px) {
          .painel-resumo { grid-template-columns: 1fr; }
          [style*="display: flex"][style*="gap: 16px"] { flex-direction: column; align-items: flex-start !important; justify-content: flex-start !important; }
          [style*="display: flex"][style*="gap: 8px"][style*="flex-wrap: wrap"] { justify-content: flex-start !important; }
        }
        @media (max-width: 480px) { .painel-resumo { grid-template-columns: 1fr; } }
      `}</style>
        <div style={{ maxWidth: "960px", margin: "0 auto" }}>
          <h1
            style={{
              fontSize: "2rem",
              fontWeight: "bold",
              color: "var(--text-primary)",
              marginBottom: "2rem",
            }}
          >
            {
              {
                orcamentos: "Orçamentos",
                clientes: "Clientes",
                relatorios: "Relatórios",
                configuracoes: "Configurações",
              }[abaAtiva]
            }
          </h1>

          <section hidden={abaAtiva !== "orcamentos"}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
                flexWrap: "wrap",
                marginBottom: "2rem",
              }}
            >
              <h2
                style={{
                  fontSize: "1.5rem",
                  fontWeight: "bold",
                  color: "var(--text-primary)",
                }}
              >
                Orçamentos
              </h2>
              <button
                className="button-primary"
                onClick={() => setModalNovoAberto(true)}
              >
                + Novo orçamento
              </button>
            </div>
            <div className="painel-resumo">
              {[
                ["Orçamentos hoje", orcamentosHoje.length],
                ["Aprovados hoje", formatarMoeda(aprovadosHoje)],
                [
                  "Aguardando",
                  lista.filter((o) => o.status === "enviado").length,
                ],
                ["Concluídos", lista.filter((o) => o.status === "pago").length],
              ].map(([rotulo, valor]) => (
                <div className="card painel-resumo-card" key={rotulo}>
                  <p className="painel-resumo-rotulo">{rotulo}</p>
                  <p className="painel-resumo-valor">{valor}</p>
                </div>
              ))}
            </div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "1rem",
                marginBottom: "2rem",
                color: "var(--text-secondary)",
              }}
            >
              <p>
                Em aberto: <strong>{formatarMoeda(totalAberto)}</strong>
              </p>
              <p>
                Pago: <strong>{formatarMoeda(totalPago)}</strong>
              </p>
            </div>

            <div
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
                alignItems: "center",
                marginBottom: "12px",
              }}
            >
              <input
                type="search"
                placeholder="Buscar por cliente..."
                value={buscaCliente}
                onChange={(e) => {
                  setBuscaCliente(e.target.value);
                  setPaginaAtual(1);
                }}
                style={{
                  flex: "1",
                  minWidth: "220px",
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--border-input)",
                  borderRadius: "8px",
                  padding: "9px 12px",
                  color: "var(--text-primary)",
                }}
              />
              {["Todos", "Enviado", "Aprovado", "Pago"].map((status) => {
                const statusValue = status.toLowerCase() as
                  | "todos"
                  | "enviado"
                  | "aprovado"
                  | "pago";
                const isAtivo = filtroStatus === statusValue;
                return (
                  <button
                    key={status}
                    onClick={() => {
                      setFiltroStatus(statusValue);
                      setPaginaAtual(1);
                    }}
                    style={{
                      backgroundColor: isAtivo ? "#1d4ed8" : "var(--surface)",
                      color: isAtivo ? "white" : "var(--text-primary)",
                      border: "1px solid var(--border-input)",
                      borderRadius: "20px",
                      padding: "8px 16px",
                      fontSize: "0.875rem",
                      fontWeight: "500",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {status}
                  </button>
                );
              })}
              {(buscaCliente.trim() !== "" || filtroStatus !== "todos") && (
                <button
                  onClick={() => {
                    setBuscaCliente("");
                    setFiltroStatus("todos");
                    setPaginaAtual(1);
                  }}
                  style={{
                    backgroundColor: "transparent",
                    color: "var(--text-secondary)",
                    border: "none",
                    fontSize: "0.875rem",
                    cursor: "pointer",
                    textDecoration: "underline",
                    padding: "0",
                  }}
                >
                  Limpar filtros
                </button>
              )}
            </div>

            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {(() => {
                const totalPaginas = Math.max(
                  1,
                  Math.ceil(orcamentosFiltrados.length / ITENS_POR_PAGINA),
                );
                const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
                const fim = inicio + ITENS_POR_PAGINA;
                const orcamentosExibidos = orcamentosFiltrados.slice(
                  inicio,
                  fim,
                );

                return (
                  <>
                    {orcamentosExibidos.length === 0 && lista.length > 0 && (
                      <div
                        style={{
                          backgroundColor: "var(--surface)",
                          border: "1px solid var(--border)",
                          borderRadius: "12px",
                          padding: "32px 16px",
                          textAlign: "center",
                        }}
                      >
                        <p
                          style={{
                            color: "var(--text-secondary)",
                            fontSize: "0.95rem",
                          }}
                        >
                          Nenhum orçamento corresponde aos filtros atuais.
                        </p>
                      </div>
                    )}
                    {orcamentosExibidos.map((o) => (
                      <div
                        key={o.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "16px",
                          backgroundColor: "var(--surface)",
                          border: "1px solid var(--border)",
                          borderRadius: "12px",
                          padding: "14px 16px",
                          flexWrap: "wrap",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            minWidth: "150px",
                            flex: "1",
                          }}
                        >
                          <p
                            style={{
                              fontWeight: "700",
                              fontSize: "1rem",
                              color: "var(--text-primary)",
                              marginBottom: "0.25rem",
                            }}
                          >
                            {o.cliente}
                          </p>
                          <p
                            style={{
                              color: "var(--text-secondary)",
                              fontSize: "0.875rem",
                            }}
                          >
                            {o.servico}
                          </p>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: "0.5rem",
                            flex: "0 0 auto",
                          }}
                        >
                          <p
                            style={{
                              fontSize: "1.25rem",
                              fontWeight: "700",
                              color: "var(--accent-primary)",
                            }}
                          >
                            {formatarMoeda(o.valor)}
                          </p>
                          <StatusBadge status={o.status} />
                        </div>

                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap",
                            flex: "0 0 auto",
                            justifyContent: "flex-end",
                          }}
                        >
                          <button
                            className="button-secondary"
                            onClick={() => copiarLink(o)}
                            style={{
                              padding: "0.5rem 0.75rem",
                              fontSize: "0.875rem",
                              whiteSpace: "nowrap",
                            }}
                          >
                            Copiar link
                          </button>
                          <a
                            style={{
                              padding: "0.5rem 0.75rem",
                              fontSize: "0.875rem",
                              backgroundColor: "var(--status-approved)",
                              color: "white",
                              borderRadius: "0.375rem",
                              textAlign: "center",
                              textDecoration: "none",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              whiteSpace: "nowrap",
                            }}
                            href={linkWhatsApp(o)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Enviar no WhatsApp
                          </a>
                          <button
                            onClick={() => carregar()}
                            style={{
                              padding: "0.5rem 0.75rem",
                              fontSize: "0.875rem",
                              whiteSpace: "nowrap",
                            }}
                            className="button-secondary"
                          >
                            Atualizar
                          </button>
                          {o.status !== "pago" && (
                            <button
                              onClick={() => marcarPago(o.id)}
                              style={{
                                padding: "0.5rem 0.75rem",
                                fontSize: "0.875rem",
                                whiteSpace: "nowrap",
                              }}
                              className="button-secondary"
                            >
                              Marcar como pago
                            </button>
                          )}
                        </div>
                      </div>
                    ))}

                    {orcamentosFiltrados.length > 0 && (
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          gap: "1rem",
                          marginTop: "2rem",
                          flexWrap: "wrap",
                        }}
                      >
                        <button
                          onClick={() =>
                            setPaginaAtual(Math.max(1, paginaAtual - 1))
                          }
                          disabled={paginaAtual === 1}
                          style={{
                            padding: "0.5rem 1rem",
                            fontSize: "0.875rem",
                          }}
                          className="button-secondary"
                        >
                          Anterior
                        </button>
                        <p
                          style={{
                            color: "var(--text-secondary)",
                            fontSize: "0.875rem",
                            whiteSpace: "nowrap",
                          }}
                        >
                          Página {paginaAtual} de {totalPaginas} •{" "}
                          {orcamentosFiltrados.length} orçamentos
                        </p>
                        <button
                          onClick={() =>
                            setPaginaAtual(
                              Math.min(totalPaginas, paginaAtual + 1),
                            )
                          }
                          disabled={paginaAtual === totalPaginas}
                          style={{
                            padding: "0.5rem 1rem",
                            fontSize: "0.875rem",
                          }}
                          className="button-secondary"
                        >
                          Próxima
                        </button>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </section>

          {modalNovoAberto && (
            <div
              style={{
                position: "fixed",
                inset: "0",
                background: "rgba(15, 23, 42, 0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "16px",
                zIndex: 1000,
              }}
              onClick={(e) => {
                if (e.target === e.currentTarget) setModalNovoAberto(false);
              }}
            >
              <div
                style={{
                  maxWidth: "680px",
                  width: "100%",
                  maxHeight: "90vh",
                  overflowY: "auto",
                  borderRadius: "14px",
                  padding: "24px",
                  backgroundColor: "var(--surface)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "1.5rem",
                  }}
                >
                  <h2
                    style={{
                      fontSize: "1.25rem",
                      fontWeight: "700",
                      color: "var(--text-primary)",
                    }}
                  >
                    Novo orçamento
                  </h2>
                  <button
                    onClick={() => setModalNovoAberto(false)}
                    aria-label="Fechar modal"
                    style={{
                      background: "none",
                      border: "none",
                      fontSize: "1.5rem",
                      cursor: "pointer",
                      color: "var(--text-secondary)",
                      padding: 0,
                    }}
                  >
                    ×
                  </button>
                </div>
                <form
                  onSubmit={salvar}
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(min(250px, 100%), 1fr))",
                    gap: "1rem",
                    alignItems: "start",
                  }}
                >
                  <CampoTexto
                    label="Cliente"
                    name="cliente"
                    placeholder="Nome do cliente"
                    aria-label="Nome do cliente"
                    required
                  />
                  <CampoTexto
                    label="WhatsApp"
                    name="telefone"
                    type="tel"
                    placeholder="WhatsApp com DDD"
                    aria-label="WhatsApp com DDD"
                    required
                  />
                  <CampoTexto
                    label="Serviço"
                    name="servico"
                    placeholder="Serviço"
                    aria-label="Serviço"
                    required
                  />
                  <CampoTexto
                    label="Detalhes"
                    name="detalhes"
                    placeholder="Detalhes (opcional)"
                    aria-label="Detalhes (opcional)"
                  />
                  <CampoTexto
                    label="Valor"
                    name="valor"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Valor (ex.: 250.00)"
                    aria-label="Valor"
                    required
                  />
                  <CampoTexto
                    label="Prazo em dias"
                    name="prazo_dias"
                    type="number"
                    min="0"
                    step="1"
                    defaultValue="3"
                    required
                  />
                  <CampoTexto
                    label="Válido até"
                    name="valido_ate"
                    type="date"
                  />
                  <CampoTexto
                    label="Chave Pix"
                    name="chave_pix"
                    placeholder="Sua chave Pix"
                    aria-label="Sua chave Pix"
                    value={chavePix}
                    onChange={(e) => setChavePix(e.target.value)}
                    required
                  />
                  <CampoTexto
                    label="Recebedor"
                    name="recebedor_nome"
                    placeholder="Nome do recebedor (máx. 25)"
                    aria-label="Nome do recebedor"
                    maxLength={25}
                    value={recebedorNome}
                    onChange={(e) => setRecebedorNome(e.target.value)}
                  />
                  <CampoTexto
                    label="Cidade"
                    name="recebedor_cidade"
                    placeholder="Cidade (máx. 15)"
                    aria-label="Cidade"
                    maxLength={15}
                    value={recebedorCidade}
                    onChange={(e) => setRecebedorCidade(e.target.value)}
                  />
                  <button
                    disabled={salvando}
                    style={{ gridColumn: "1 / -1" }}
                    className="button-primary"
                  >
                    {salvando ? "Salvando..." : "Salvar orçamento"}
                  </button>
                </form>
              </div>
            </div>
          )}

          {abaAtiva === "clientes" && (
            <div style={{ display: "grid", gap: "1rem" }}>
              {clientes.size === 0 && <p>Nenhum cliente encontrado.</p>}
              {Array.from(clientes.entries()).map(([telefone, cliente]) => (
                <div className="card" key={telefone}>
                  <h2 style={{ fontWeight: 700, fontSize: "1.125rem" }}>
                    {cliente.nome}
                  </h2>
                  <p>WhatsApp: {cliente.telefone}</p>
                  <p>Orçamentos: {cliente.quantidade}</p>
                  <p>Total: {formatarMoeda(cliente.total)}</p>
                  {normalizarTelefoneWhatsApp(cliente.telefone) && (
                    <a
                      href={`https://wa.me/${normalizarTelefoneWhatsApp(cliente.telefone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Abrir conversa no WhatsApp
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          {abaAtiva === "relatorios" && (
            <div className="painel-resumo">
              {[
                ["Total em aberto", formatarMoeda(totalAberto)],
                ["Total aprovado", formatarMoeda(totalAprovado)],
                ["Total pago", formatarMoeda(totalPago)],
                [
                  "Taxa de aprovação",
                  `${lista.length ? ((aprovados.length / lista.length) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) : "0"}%`,
                ],
              ].map(([rotulo, valor]) => (
                <div className="card painel-resumo-card" key={rotulo}>
                  <p className="painel-resumo-rotulo">{rotulo}</p>
                  <p className="painel-resumo-valor">{valor}</p>
                </div>
              ))}
            </div>
          )}

          {abaAtiva === "configuracoes" && (
            <form
              className="card"
              onSubmit={salvarConfiguracoes}
              style={{ display: "grid", gap: "1rem", maxWidth: "600px" }}
            >
              <CampoTexto
                label="Chave Pix"
                name="chave_pix"
                defaultValue={chavePix}
              />
              <CampoTexto
                label="Recebedor"
                name="recebedor_nome"
                maxLength={25}
                defaultValue={recebedorNome}
              />
              <CampoTexto
                label="Cidade"
                name="recebedor_cidade"
                maxLength={15}
                defaultValue={recebedorCidade}
              />
              <button type="submit" className="button-primary">
                Salvar configurações
              </button>
            </form>
          )}
        </div>
      </main>
    </MenuLateral>
  );
}
