import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";
import { supabase } from "./supabase";
import { CampoTexto } from "./components/CampoTexto";
import { MenuLateral, type AbaPainel } from "./components/MenuLateral";
import { StatusBadge } from "./components/StatusBadge";
import { useToast } from "./components/ToastProvider";
import { formatarMoeda, normalizarTelefoneWhatsApp } from "./utils/formato";
import { Master } from "./Master";
import { WHATSAPP_SUPORTE, EMAIL_SUPORTE } from "./config";
import { Planos } from "./Planos";
import type {
  StatusOrcamento,
  StatusAcessoUsuario,
  ItemOrcamento,
} from "./types/dominio";

type Orcamento = {
  id: string;
  cliente: string;
  telefone: string;
  servico: string;
  valor: number;
  status: StatusOrcamento;
  criado_em: string;
  pago_em: string | null;
  recebedor_nome: string;
  recebedor_cidade: string;
  recebedor_endereco: string;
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
  const [ehAdmin, setEhAdmin] = useState(false);
  const [lista, setLista] = useState<Orcamento[]>([]);
  const [chavePix, setChavePix] = useState("");
  const [recebedorNome, setRecebedorNome] = useState("");
  const [recebedorCidade, setRecebedorCidade] = useState("PARNAIBA");
  const [recebedorEndereco, setRecebedorEndereco] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [modalNovoAberto, setModalNovoAberto] = useState(false);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [buscaCliente, setBuscaCliente] = useState("");
  const [filtroStatus, setFiltroStatus] = useState<
    "todos" | "enviado" | "aprovado" | "pago"
  >("todos");
  const [acesso, setAcesso] = useState<StatusAcessoUsuario | null>(null);
  const [verPlanos, setVerPlanos] = useState(false);
  const [configInicialAberta, setConfigInicialAberta] = useState(false);
  const [etapaConfig, setEtapaConfig] = useState(1);
  const [configEndereco, setConfigEndereco] = useState("");
  const [configNome, setConfigNome] = useState("");
  const [configCidade, setConfigCidade] = useState("PARNAIBA");
  const [configChavePix, setConfigChavePix] = useState("");
  const [itensForm, setItensForm] = useState<ItemOrcamento[]>([
    { descricao: "", quantidade: 1, valor_unitario: 0 },
  ]);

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

  async function carregarStatusAcesso() {
    const { data, error } = await supabase.rpc("status_acesso");
    if (error) {
      toast.erro("Erro ao carregar status de acesso.");
    } else {
      const acessoData = Array.isArray(data) ? data[0] : data;
      setAcesso(acessoData);
    }
  }

  async function verificarAdmin() {
    const { data, error } = await supabase.rpc("sou_admin");
    if (!error && data) {
      setEhAdmin(true);
    }
  }

  useEffect(() => {
    void carregar();
    void carregarStatusAcesso();
    void verificarAdmin();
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
      setRecebedorEndereco(localStorage.getItem("recebedor_endereco") ?? "");
      const onboardOk = localStorage.getItem("orcafacil_onboard_ok");
      if (onboardOk !== "1") {
        const chaveSalva = localStorage.getItem("chave_pix");
        if (!chaveSalva) {
          setConfigInicialAberta(true);
          setEtapaConfig(1);
        }
      }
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
    if (acesso?.pode_usar === false) {
      toast.erro("Período de teste encerrado. Ative seu plano para continuar.");
      return;
    }
    const form = e.currentTarget;
    const campos = new FormData(form);

    const itensValidos = itensForm.filter(
      (item) =>
        item.descricao.trim() !== "" &&
        item.quantidade > 0 &&
        item.valor_unitario > 0,
    );

    if (itensValidos.length === 0) {
      toast.erro("Adicione pelo menos um item válido com quantidade e valor.");
      return;
    }

    const totalCalculado = itensValidos.reduce(
      (sum, item) => sum + item.quantidade * item.valor_unitario,
      0,
    );

    let servico = String(campos.get("servico") ?? "").trim();
    if (!servico && itensValidos.length > 0) {
      servico = itensValidos[0].descricao;
      if (itensValidos.length > 1) {
        servico += ` (+${itensValidos.length - 1} item${itensValidos.length > 2 ? "ns" : ""})`;
      }
    }

    const dados = {
      cliente: String(campos.get("cliente") ?? "").trim(),
      telefone: String(campos.get("telefone") ?? "").trim(),
      servico,
      detalhes: String(campos.get("detalhes") ?? "").trim() || null,
      valor: totalCalculado,
      prazo_dias: Number(campos.get("prazo_dias")),
      valido_ate: String(campos.get("valido_ate") ?? "") || null,
      chave_pix: chavePix.trim(),
      recebedor_nome: recebedorNome.trim(),
      recebedor_cidade: recebedorCidade.trim(),
      recebedor_endereco: recebedorEndereco.trim(),
      itens: itensValidos,
    };
    if (!dados.cliente || !dados.telefone || !dados.chave_pix) {
      toast.erro("Preencha todos os campos obrigatórios.");
      return;
    }
    setSalvando(true);
    const { error } = await supabase.from("orcamentos").insert(dados);
    if (error) {
      if (
        error.code === "42501" ||
        error.message.includes("row-level security")
      ) {
        toast.erro(
          "Período de teste encerrado. Ative seu plano para continuar.",
        );
        await carregarStatusAcesso();
      } else {
        toast.erro(error.message);
      }
      setSalvando(false);
      return;
    }
    try {
      localStorage.setItem("chave_pix", dados.chave_pix);
      localStorage.setItem("recebedor_nome", dados.recebedor_nome);
      localStorage.setItem("recebedor_cidade", dados.recebedor_cidade);
      localStorage.setItem("recebedor_endereco", dados.recebedor_endereco);
    } catch {
      toast.erro("Orçamento salvo, mas não foi possível guardar os dados.");
    }
    form.reset();
    setChavePix(dados.chave_pix);
    setRecebedorNome(dados.recebedor_nome);
    setRecebedorCidade(dados.recebedor_cidade);
    setRecebedorEndereco(dados.recebedor_endereco);
    setItensForm([{ descricao: "", quantidade: 1, valor_unitario: 0 }]);
    toast.sucesso("Orçamento criado com sucesso!");
    setModalNovoAberto(false);
    await carregar();
    setSalvando(false);
  }

  async function marcarPago(id: string) {
    if (acesso?.pode_usar === false) {
      toast.erro("Período de teste encerrado. Ative seu plano para continuar.");
      return;
    }
    const { error } = await supabase
      .from("orcamentos")
      .update({ status: "pago", pago_em: new Date().toISOString() })
      .eq("id", id);
    if (error) {
      if (
        error.code === "42501" ||
        error.message.includes("row-level security")
      ) {
        toast.erro(
          "Período de teste encerrado. Ative seu plano para continuar.",
        );
        await carregarStatusAcesso();
      } else {
        toast.erro(error.message);
      }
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
    const endereco = String(campos.get("recebedor_endereco") ?? "").trim();
    try {
      localStorage.setItem("chave_pix", pix);
      localStorage.setItem("recebedor_nome", nome);
      localStorage.setItem("recebedor_cidade", cidade);
      localStorage.setItem("recebedor_endereco", endereco);
      setChavePix(pix);
      setRecebedorNome(nome);
      setRecebedorCidade(cidade);
      setRecebedorEndereco(endereco);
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
      aoSelecionar={(aba) => {
        setAbaAtiva(aba);
        setVerPlanos(false);
      }}
      aoSair={() => {
        void supabase.auth.signOut();
      }}
      iniciaisUsuario={iniciaisUsuario}
      emailUsuario={emailUsuario}
      ehAdmin={ehAdmin}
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
        .painel-titulo-acoes { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 2rem; }
        .painel-titulo-acoes h2 { font-size: 1.5rem; font-weight: bold; color: var(--text-primary); margin: 0; }
        .painel-busca-filtros { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-bottom: 12px; }
        .painel-busca-input { flex: 1; min-width: 220px; background-color: var(--surface); border: 1px solid var(--border-input); border-radius: 8px; padding: 9px 12px; color: var(--text-primary); }
        .painel-status-btn { background-color: var(--surface); color: var(--text-primary); border: 1px solid var(--border-input); border-radius: 20px; padding: 8px 16px; font-size: 0.875rem; font-weight: 500; cursor: pointer; white-space: nowrap; }
        .painel-status-btn.ativo { background-color: #1d4ed8; color: white; }
        .painel-limpar-btn { background-color: transparent; color: var(--text-secondary); border: none; font-size: 0.875rem; cursor: pointer; text-decoration: underline; padding: 0; }
        .painel-orcamento-item { display: flex; align-items: center; justify-content: space-between; gap: 16px; background-color: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 14px 16px; flex-wrap: wrap; }
        .painel-orcamento-info { display: flex; flex-direction: column; min-width: 150px; flex: 1; }
        .painel-orcamento-info-cliente { font-weight: 700; font-size: 1rem; color: var(--text-primary); margin-bottom: 0.25rem; }
        .painel-orcamento-info-servico { color: var(--text-secondary); font-size: 0.875rem; }
        .painel-orcamento-valor-status { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; flex: 0 0 auto; }
        .painel-orcamento-valor { font-size: 1.25rem; font-weight: 700; color: var(--accent-primary); }
        .painel-orcamento-acoes { display: flex; gap: 8px; flex-wrap: wrap; flex: 0 0 auto; justify-content: flex-end; }
        @media (max-width: 768px) {
          .painel-titulo-acoes { flex-direction: row; gap: 10px; }
          .painel-titulo-acoes h2 { font-size: 1.25rem; }
          .painel-titulo-acoes .button-primary { padding: 8px 12px; font-size: 0.82rem; }
          .painel-resumo { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-bottom: 1.5rem; }
          .painel-resumo-card { padding: 10px 12px; }
          .painel-resumo-rotulo { font-size: 0.72rem; margin-bottom: 0.25rem; }
          .painel-resumo-valor { font-size: 1.05rem; }
          .painel-busca-filtros { gap: 6px; margin-bottom: 10px; }
          .painel-busca-input { flex: 1 1 100%; padding: 8px 10px; font-size: 0.85rem; }
          .painel-status-btn { padding: 5px 10px; font-size: 0.76rem; }
          .painel-orcamento-item { gap: 8px; padding: 10px 12px; }
          .painel-orcamento-info { min-width: auto; }
          .painel-orcamento-info-cliente { font-size: 0.95rem; }
          .painel-orcamento-info-servico { font-size: 0.8rem; }
          .painel-orcamento-valor { font-size: 0.92rem; }
          .painel-orcamento-acoes { gap: 6px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .painel-orcamento-acoes button, .painel-orcamento-acoes a { padding: 7px 8px !important; font-size: 0.76rem !important; }
        }
        @media (max-width: 480px) { .painel-resumo { grid-template-columns: 1fr; } }
      `}</style>
        {!verPlanos && (
          <div style={{ maxWidth: "960px", margin: "0 auto" }}>
            <h1
              style={{
                fontSize: "2rem",
                fontWeight: "bold",
                color: "var(--text-primary)",
                marginBottom: "1.5rem",
              }}
            >
              {
                {
                  orcamentos: "Orçamentos",
                  clientes: "Clientes",
                  relatorios: "Relatórios",
                  configuracoes: "Configurações",
                  master: "Master",
                }[abaAtiva]
              }
            </h1>

            <section hidden={abaAtiva !== "orcamentos"}>
              <div className="painel-titulo-acoes">
                <h2>Orçamentos</h2>
                <button
                  className="button-primary"
                  type="button"
                  onClick={() => setModalNovoAberto(true)}
                  disabled={acesso?.pode_usar === false}
                >
                  + Novo orçamento
                </button>
              </div>
              {acesso && !acesso.plano_ativo && (
                <div
                  style={{
                    borderRadius: "12px",
                    padding: "12px 16px",
                    marginBottom: "1.5rem",
                    backgroundColor: acesso.pode_usar
                      ? "var(--surface)"
                      : "#fee2e2",
                    borderLeft: acesso.pode_usar
                      ? "4px solid var(--accent-primary)"
                      : "4px solid #ef4444",
                    color: acesso.pode_usar ? "var(--text-primary)" : "#7f1d1d",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "12px",
                  }}
                >
                  <span style={{ fontSize: "0.95rem" }}>
                    {acesso.pode_usar
                      ? `Teste grátis: ${acesso.dias_restantes} dia(s) restante(s)`
                      : "Seu período de teste de 7 dias encerrou. Seus orçamentos antigos continuam disponíveis para consulta."}
                  </span>
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setVerPlanos(true)}
                      style={{
                        color: acesso.pode_usar
                          ? "var(--accent-primary)"
                          : "#dc2626",
                        backgroundColor: "transparent",
                        border: "none",
                        textDecoration: "none",
                        fontWeight: "500",
                        fontSize: "0.9rem",
                        whiteSpace: "nowrap",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      Ver planos
                    </button>
                    <a
                      href={`https://wa.me/${WHATSAPP_SUPORTE}?text=${encodeURIComponent(
                        acesso.pode_usar
                          ? "Olá! Gostaria de ativar meu plano."
                          : `Olá! Meu período de teste expirou. Meu e-mail é: ${emailUsuario}`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: acesso.pode_usar
                          ? "var(--accent-primary)"
                          : "#dc2626",
                        textDecoration: "none",
                        fontWeight: "500",
                        fontSize: "0.9rem",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {acesso.pode_usar
                        ? "Ativar plano"
                        : "Liberar acesso no WhatsApp"}
                    </a>
                    {EMAIL_SUPORTE.trim() !== "" && (
                      <a
                        href={`mailto:${EMAIL_SUPORTE}?subject=${encodeURIComponent("Ativar plano OrçaFácil")}&body=${encodeURIComponent(
                          acesso.pode_usar
                            ? "Olá! Gostaria de ativar meu plano."
                            : `Olá! Meu período de teste expirou. Meu e-mail é: ${emailUsuario}`,
                        )}`}
                        style={{
                          color: acesso.pode_usar
                            ? "var(--accent-primary)"
                            : "#dc2626",
                          textDecoration: "none",
                          fontWeight: "500",
                          fontSize: "0.9rem",
                          whiteSpace: "nowrap",
                        }}
                      >
                        Enviar e-mail
                      </a>
                    )}
                  </div>
                </div>
              )}
              <div className="painel-resumo">
                {[
                  ["Orçamentos hoje", orcamentosHoje.length],
                  ["Aprovados hoje", formatarMoeda(aprovadosHoje)],
                  [
                    "Aguardando",
                    lista.filter((o) => o.status === "enviado").length,
                  ],
                  [
                    "Concluídos",
                    lista.filter((o) => o.status === "pago").length,
                  ],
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

              <div className="painel-busca-filtros">
                <input
                  type="search"
                  placeholder="Buscar por cliente..."
                  value={buscaCliente}
                  onChange={(e) => {
                    setBuscaCliente(e.target.value);
                    setPaginaAtual(1);
                  }}
                  className="painel-busca-input"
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
                      type="button"
                      aria-pressed={isAtivo}
                      onClick={() => {
                        setFiltroStatus(statusValue);
                        setPaginaAtual(1);
                      }}
                      className={`painel-status-btn ${isAtivo ? "ativo" : ""}`}
                    >
                      {status}
                    </button>
                  );
                })}
                {(buscaCliente.trim() !== "" || filtroStatus !== "todos") && (
                  <button
                    type="button"
                    onClick={() => {
                      setBuscaCliente("");
                      setFiltroStatus("todos");
                      setPaginaAtual(1);
                    }}
                    className="painel-limpar-btn"
                  >
                    Limpar filtros
                  </button>
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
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
                        <div key={o.id} className="painel-orcamento-item">
                          <div className="painel-orcamento-info">
                            <p className="painel-orcamento-info-cliente">
                              {o.cliente}
                            </p>
                            <p className="painel-orcamento-info-servico">
                              {o.servico}
                            </p>
                          </div>

                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: "8px",
                              flex: "0 0 auto",
                              minWidth: "120px",
                            }}
                          >
                            <p className="painel-orcamento-valor">
                              {formatarMoeda(o.valor)}
                            </p>
                            <StatusBadge status={o.status} />
                          </div>

                          <div className="painel-orcamento-acoes">
                            <button
                              type="button"
                              className="button-secondary"
                              onClick={() => copiarLink(o)}
                            >
                              Copiar link
                            </button>
                            <a
                              style={{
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
                              type="button"
                              onClick={() => carregar()}
                              className="button-secondary"
                            >
                              Atualizar
                            </button>
                            {o.status !== "pago" && (
                              <button
                                type="button"
                                onClick={() => marcarPago(o.id)}
                                className="button-secondary"
                                disabled={acesso?.pode_usar === false}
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
                            type="button"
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
                            type="button"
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
                  role="dialog"
                  aria-modal="true"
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
                      type="button"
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
                      placeholder="Serviço (opcional)"
                      aria-label="Serviço"
                    />
                    <CampoTexto
                      label="Detalhes"
                      name="detalhes"
                      placeholder="Detalhes (opcional)"
                      aria-label="Detalhes (opcional)"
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
                    <CampoTexto
                      label="Endereço"
                      name="recebedor_endereco"
                      placeholder="Endereço (máx. 120) - opcional"
                      aria-label="Endereço do recebedor"
                      maxLength={120}
                      value={recebedorEndereco}
                      onChange={(e) => setRecebedorEndereco(e.target.value)}
                    />

                    <div style={{ gridColumn: "1 / -1", marginTop: "1rem" }}>
                      <h3
                        style={{
                          fontSize: "1rem",
                          fontWeight: "600",
                          marginBottom: "1rem",
                          color: "var(--text-primary)",
                        }}
                      >
                        Itens
                      </h3>
                      <div className="modal-items-header">
                        <div>Descrição</div>
                        <div>Qtd</div>
                        <div>Valor un.</div>
                        <div>Subtotal</div>
                        <div />
                      </div>

                      <style>{`
                      @media (max-width: 600px) {
                        .modal-items-header { display: none; }
                      }
                      @media (min-width: 601px) {
                        .modal-items-header { 
                          display: grid;
                          grid-template-columns: minmax(0, 1fr) 72px 104px auto;
                          gap: 8px;
                          align-items: center;
                          margin-bottom: 0.5rem;
                          padding-bottom: 0.5rem;
                          border-bottom: 1px solid var(--border-subtle);
                          font-size: 0.75rem;
                          font-weight: 600;
                          color: var(--text-secondary);
                          text-transform: uppercase;
                        }
                      }
                      .modal-item-linha {
                        display: grid;
                        grid-template-columns: minmax(0, 1fr) 72px 104px auto 34px;
                        gap: 8px;
                        align-items: center;
                        margin-bottom: 8px;
                      }
                      @media (max-width: 600px) {
                        .modal-item-linha {
                          grid-template-columns: 1fr;
                          grid-template-areas:
                            "desc"
                            "controls";
                          gap: 8px;
                        }
                        .modal-item-desc {
                          grid-area: desc;
                        }
                        .modal-item-controls {
                          grid-area: controls;
                          display: grid;
                          grid-template-columns: 72px 104px auto 34px;
                          gap: 8px;
                          align-items: center;
                        }
                      }
                      @media (min-width: 601px) {
                        .modal-item-controls {
                          display: contents;
                        }
                        .modal-item-desc {
                          display: contents;
                        }
                      }
                    `}</style>
                      <div className="modal-items-header">
                        <div>Descrição</div>
                        <div>Qtd</div>
                        <div>Valor un.</div>
                        <div>Subtotal</div>
                      </div>
                      {itensForm.map((item, idx) => (
                        <div key={idx} className="modal-item-linha">
                          <div className="modal-item-desc">
                            <input
                              type="text"
                              placeholder="Descrição"
                              value={item.descricao}
                              onChange={(e) => {
                                const novosItens = [...itensForm];
                                novosItens[idx].descricao = e.target.value;
                                setItensForm(novosItens);
                              }}
                              style={{
                                padding: "0.5rem",
                                borderRadius: "4px",
                                border: "1px solid var(--border-input)",
                                backgroundColor: "var(--bg-light)",
                                color: "var(--text-primary)",
                                fontSize: "0.875rem",
                              }}
                            />
                          </div>
                          <div className="modal-item-controls">
                            <input
                              type="number"
                              placeholder="Qtd"
                              min="0.01"
                              step="0.01"
                              value={item.quantidade || ""}
                              onChange={(e) => {
                                const novosItens = [...itensForm];
                                novosItens[idx].quantidade =
                                  Number(e.target.value) || 0;
                                setItensForm(novosItens);
                              }}
                              style={{
                                width: "72px",
                                padding: "0.5rem",
                                borderRadius: "4px",
                                border: "1px solid var(--border-input)",
                                backgroundColor: "var(--bg-light)",
                                color: "var(--text-primary)",
                                fontSize: "0.875rem",
                              }}
                            />
                            <input
                              type="number"
                              placeholder="Valor un."
                              min="0.01"
                              step="0.01"
                              value={item.valor_unitario || ""}
                              onChange={(e) => {
                                const novosItens = [...itensForm];
                                novosItens[idx].valor_unitario =
                                  Number(e.target.value) || 0;
                                setItensForm(novosItens);
                              }}
                              style={{
                                width: "104px",
                                padding: "0.5rem",
                                borderRadius: "4px",
                                border: "1px solid var(--border-input)",
                                backgroundColor: "var(--bg-light)",
                                color: "var(--text-primary)",
                                fontSize: "0.875rem",
                              }}
                            />
                            <div
                              style={{
                                fontSize: "0.75rem",
                                color: "var(--text-secondary)",
                                whiteSpace: "nowrap",
                                textAlign: "right",
                              }}
                            >
                              {formatarMoeda(
                                item.quantidade * item.valor_unitario,
                              )}
                            </div>
                            {itensForm.length > 1 && (
                              <button
                                type="button"
                                aria-label="Remover item"
                                onClick={() => {
                                  setItensForm(
                                    itensForm.filter((_, i) => i !== idx),
                                  );
                                }}
                                style={{
                                  width: "34px",
                                  height: "34px",
                                  padding: 0,
                                  backgroundColor: "#fee2e2",
                                  color: "#dc2626",
                                  border: "none",
                                  borderRadius: "8px",
                                  cursor: "pointer",
                                  fontSize: "1.25rem",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                ×
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setItensForm([
                            ...itensForm,
                            { descricao: "", quantidade: 1, valor_unitario: 0 },
                          ]);
                        }}
                        style={{
                          padding: "0.5rem 1rem",
                          backgroundColor: "transparent",
                          color: "var(--accent-primary)",
                          border: "1px solid var(--accent-primary)",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "0.875rem",
                          fontWeight: "500",
                          marginTop: "0.5rem",
                        }}
                      >
                        + Adicionar item
                      </button>
                    </div>

                    <div
                      style={{
                        gridColumn: "1 / -1",
                        padding: "1rem",
                        backgroundColor: "var(--bg-light)",
                        borderRadius: "8px",
                        textAlign: "right",
                        marginTop: "0.5rem",
                      }}
                    >
                      <p
                        style={{
                          fontSize: "0.875rem",
                          color: "var(--text-secondary)",
                          margin: 0,
                        }}
                      >
                        Total
                      </p>
                      <p
                        style={{
                          fontSize: "1.5rem",
                          fontWeight: "700",
                          color: "var(--accent-primary)",
                          margin: "0.25rem 0 0 0",
                        }}
                      >
                        {formatarMoeda(
                          itensForm.reduce(
                            (sum, item) =>
                              sum + item.quantidade * item.valor_unitario,
                            0,
                          ),
                        )}
                      </p>
                    </div>

                    <button
                      type="submit"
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

            {configInicialAberta && (
              <div
                style={{
                  position: "fixed",
                  inset: "0",
                  background: "rgba(15, 23, 42, 0.5)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "16px",
                  zIndex: 1001,
                }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    localStorage.setItem("orcafacil_onboard_ok", "1");
                    setConfigInicialAberta(false);
                  }
                }}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  style={{
                    maxWidth: "420px",
                    width: "100%",
                    borderRadius: "14px",
                    padding: "24px",
                    backgroundColor: "var(--surface)",
                  }}
                >
                  <div style={{ marginBottom: "1.5rem", textAlign: "center" }}>
                    <p
                      style={{
                        fontSize: "0.875rem",
                        color: "var(--text-secondary)",
                        margin: 0,
                      }}
                    >
                      Configuração inicial
                    </p>
                    <h2
                      style={{
                        fontSize: "1.25rem",
                        fontWeight: "700",
                        color: "var(--text-primary)",
                        marginTop: "0.25rem",
                      }}
                    >
                      Etapa {etapaConfig}/3
                    </h2>
                  </div>

                  {etapaConfig === 1 && (
                    <div style={{ marginBottom: "1.5rem" }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: "0.875rem",
                          fontWeight: "500",
                          marginBottom: "0.5rem",
                          color: "var(--text-primary)",
                        }}
                      >
                        Nome ou empresa
                      </label>
                      <input
                        type="text"
                        maxLength={25}
                        placeholder="Seu nome ou empresa"
                        value={configNome}
                        onChange={(e) => setConfigNome(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "0.75rem",
                          borderRadius: "8px",
                          border: "1px solid var(--border-input)",
                          backgroundColor: "var(--bg-light)",
                          color: "var(--text-primary)",
                          fontSize: "0.875rem",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                  )}

                  {etapaConfig === 2 && (
                    <div style={{ marginBottom: "1.5rem" }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: "0.875rem",
                          fontWeight: "500",
                          marginBottom: "0.5rem",
                          color: "var(--text-primary)",
                        }}
                      >
                        Cidade
                      </label>
                      <input
                        type="text"
                        maxLength={15}
                        placeholder="Sua cidade"
                        value={configCidade}
                        onChange={(e) => setConfigCidade(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "0.75rem",
                          borderRadius: "8px",
                          border: "1px solid var(--border-input)",
                          backgroundColor: "var(--bg-light)",
                          color: "var(--text-primary)",
                          fontSize: "0.875rem",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                  )}

                  {etapaConfig === 3 && (
                    <div style={{ marginBottom: "1.5rem" }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: "0.875rem",
                          fontWeight: "500",
                          marginBottom: "0.5rem",
                          color: "var(--text-primary)",
                        }}
                      >
                        Chave Pix
                      </label>
                      <input
                        type="text"
                        placeholder="Sua chave Pix"
                        value={configChavePix}
                        onChange={(e) => setConfigChavePix(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "0.75rem",
                          borderRadius: "8px",
                          border: "1px solid var(--border-input)",
                          backgroundColor: "var(--bg-light)",
                          color: "var(--text-primary)",
                          fontSize: "0.875rem",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                  )}

                  {etapaConfig === 4 && (
                    <div style={{ marginBottom: "1.5rem" }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: "0.875rem",
                          fontWeight: "500",
                          marginBottom: "0.5rem",
                          color: "var(--text-primary)",
                        }}
                      >
                        Endereço (opcional)
                      </label>
                      <input
                        type="text"
                        maxLength={120}
                        placeholder="Seu endereço"
                        value={configEndereco}
                        onChange={(e) => setConfigEndereco(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "0.75rem",
                          borderRadius: "8px",
                          border: "1px solid var(--border-input)",
                          backgroundColor: "var(--bg-light)",
                          color: "var(--text-primary)",
                          fontSize: "0.875rem",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                  )}

                  <div
                    style={{
                      display: "flex",
                      gap: "0.75rem",
                      justifyContent: "space-between",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (etapaConfig > 1) {
                          setEtapaConfig(etapaConfig - 1);
                        }
                      }}
                      disabled={etapaConfig === 1}
                      style={{
                        padding: "0.75rem 1.5rem",
                        backgroundColor: "var(--bg-light)",
                        color: "var(--text-primary)",
                        border: "1px solid var(--border-input)",
                        borderRadius: "8px",
                        cursor: etapaConfig === 1 ? "not-allowed" : "pointer",
                        fontSize: "0.875rem",
                        fontWeight: "500",
                        opacity: etapaConfig === 1 ? 0.5 : 1,
                      }}
                    >
                      Voltar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.setItem("orcafacil_onboard_ok", "1");
                        setConfigInicialAberta(false);
                        setEtapaConfig(1);
                      }}
                      style={{
                        padding: "0.75rem 1.5rem",
                        backgroundColor: "transparent",
                        color: "var(--text-secondary)",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "0.875rem",
                        fontWeight: "500",
                      }}
                    >
                      Pular
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (etapaConfig < 4) {
                          setEtapaConfig(etapaConfig + 1);
                        } else {
                          try {
                            if (configNome.trim())
                              localStorage.setItem(
                                "recebedor_nome",
                                configNome.trim(),
                              );
                            if (configCidade.trim())
                              localStorage.setItem(
                                "recebedor_cidade",
                                configCidade.trim(),
                              );
                            if (configChavePix.trim())
                              localStorage.setItem(
                                "chave_pix",
                                configChavePix.trim(),
                              );
                            if (configEndereco.trim())
                              localStorage.setItem(
                                "recebedor_endereco",
                                configEndereco.trim(),
                              );
                          } catch {}
                          setChavePix(configChavePix.trim());
                          setRecebedorNome(configNome.trim());
                          setRecebedorCidade(configCidade.trim());
                          setRecebedorEndereco(configEndereco.trim());
                          localStorage.setItem("orcafacil_onboard_ok", "1");
                          setConfigInicialAberta(false);
                          setEtapaConfig(1);
                          setConfigNome("");
                          setConfigCidade("PARNAIBA");
                          setConfigChavePix("");
                          setConfigEndereco("");
                        }
                      }}
                      className="button-primary"
                      style={{ padding: "0.75rem 1.5rem" }}
                    >
                      {etapaConfig < 4 ? "Próximo" : "Concluir"}
                    </button>
                  </div>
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
                <CampoTexto
                  label="Endereço"
                  name="recebedor_endereco"
                  maxLength={120}
                  defaultValue={recebedorEndereco}
                />
                <button type="submit" className="button-primary">
                  Salvar configurações
                </button>
              </form>
            )}

            {ehAdmin && abaAtiva === "master" && <Master />}
          </div>
        )}
        {verPlanos && (
          <Planos
            emailUsuario={emailUsuario}
            aoVoltar={() => setVerPlanos(false)}
          />
        )}
      </main>
    </MenuLateral>
  );
}
