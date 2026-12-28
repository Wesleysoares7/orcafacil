import { WHATSAPP_SUPORTE, EMAIL_SUPORTE, PRECOS_LANCAMENTO, PLANOS_DETALHES } from "./config";
import { formatarMoeda } from "./utils/formato";

interface PlanosProps {
  emailUsuario?: string;
  aoVoltar?: () => void;
}

export function Planos({ emailUsuario, aoVoltar }: PlanosProps) {
  const beneficios = [
    "Orçamentos ilimitados",
    "Aprovação em 1 clique sem login",
    "Pix Copia e Cola sem taxa por venda",
  ];

  function gerarTextoWhatsApp(titulo: string, preco: number): string {
    let texto = `Olá! Gostaria de contratar o plano ${titulo} (${formatarMoeda(preco)})`;
    if (emailUsuario) {
      texto += ` - E-mail: ${emailUsuario}`;
    }
    return texto;
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--bg-light)", padding: "2rem 1rem" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ marginBottom: "3rem", textAlign: "center" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: 700, marginBottom: "0.5rem", color: "var(--text-primary)" }}>
            Planos OrçaFácil
          </h1>
          {PRECOS_LANCAMENTO && (
            <div style={{
              display: "inline-block",
              backgroundColor: "var(--surface-soft)",
              color: "var(--text-secondary)",
              padding: "0.25rem 0.75rem",
              borderRadius: "20px",
              fontSize: "0.85rem",
              fontWeight: 500,
              marginTop: "0.5rem",
            }}>
              Preço de lançamento
            </div>
          )}
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "2rem",
          marginBottom: "2rem",
        }}>
          {Object.entries(PLANOS_DETALHES).map(([key, plano]) => {
            const precoAtual = PRECOS_LANCAMENTO ? plano.precoLancamento : plano.precoCheio;
            const valorPor30 = (precoAtual / plano.dias) * 30;

            return (
              <div
                key={key}
                style={{
                  backgroundColor: "var(--surface)",
                  border: plano.destaque ? "2px solid var(--accent-primary)" : `1px solid var(--border)`,
                  borderRadius: "12px",
                  padding: "2rem 1.5rem",
                  display: "flex",
                  flexDirection: "column",
                  position: "relative",
                  transform: plano.destaque ? "scale(1.05)" : "scale(1)",
                  transition: "transform 0.2s ease",
                }}
              >
                {plano.destaque && (
                  <div style={{
                    position: "absolute",
                    top: "-12px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    backgroundColor: "var(--accent-primary)",
                    color: "white",
                    padding: "0.25rem 0.75rem",
                    borderRadius: "20px",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                  }}>
                    Recomendado
                  </div>
                )}

                <h3 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem", color: "var(--text-primary)" }}>
                  {plano.titulo}
                </h3>
                <p style={{ fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
                  {plano.dias} dias
                </p>

                <div style={{ marginBottom: "1.5rem" }}>
                  {PRECOS_LANCAMENTO && (
                    <div style={{
                      fontSize: "0.9rem",
                      color: "var(--text-secondary)",
                      textDecoration: "line-through",
                      marginBottom: "0.25rem",
                    }}>
                      {formatarMoeda(plano.precoCheio)}
                    </div>
                  )}
                  <div style={{
                    fontSize: "2rem",
                    fontWeight: 700,
                    color: "var(--accent-primary)",
                    marginBottom: "0.25rem",
                  }}>
                    {formatarMoeda(precoAtual)}
                  </div>
                  <div style={{
                    fontSize: "0.85rem",
                    color: "var(--text-secondary)",
                  }}>
                    {formatarMoeda(valorPor30)}/mês
                  </div>
                </div>

                <ul style={{
                  listStyle: "none",
                  padding: 0,
                  margin: "1.5rem 0",
                  flex: 1,
                  gap: "0.75rem",
                  display: "flex",
                  flexDirection: "column",
                }}>
                  {beneficios.map((beneficio, idx) => (
                    <li key={idx} style={{
                      fontSize: "0.9rem",
                      color: "var(--text-primary)",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "0.75rem",
                    }}>
                      <span style={{ color: "var(--accent-primary)", fontWeight: "bold", marginTop: "0.1rem" }}>✓</span>
                      <span>{beneficio}</span>
                    </li>
                  ))}
                </ul>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "auto" }}>
                  <a
                    href={`https://wa.me/${WHATSAPP_SUPORTE}?text=${encodeURIComponent(gerarTextoWhatsApp(plano.titulo, precoAtual))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "block",
                      textAlign: "center",
                      backgroundColor: "var(--accent-primary)",
                      color: "white",
                      padding: "0.75rem 1.5rem",
                      borderRadius: "6px",
                      textDecoration: "none",
                      fontWeight: 600,
                      fontSize: "0.95rem",
                      border: "none",
                      cursor: "pointer",
                      transition: "opacity 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      (e.target as HTMLAnchorElement).style.opacity = "0.9";
                    }}
                    onMouseLeave={(e) => {
                      (e.target as HTMLAnchorElement).style.opacity = "1";
                    }}
                  >
                    Quero este plano
                  </a>
                  {EMAIL_SUPORTE.trim() !== "" && (
                    <a
                      href={`mailto:${EMAIL_SUPORTE}?subject=${encodeURIComponent(`Plano ${plano.titulo}`)}&body=${encodeURIComponent(gerarTextoWhatsApp(plano.titulo, precoAtual))}`}
                      style={{
                        display: "block",
                        textAlign: "center",
                        color: "var(--accent-primary)",
                        padding: "0.75rem 1.5rem",
                        textDecoration: "none",
                        fontWeight: 500,
                        fontSize: "0.9rem",
                        border: `1px solid var(--border-input)`,
                        borderRadius: "6px",
                        backgroundColor: "transparent",
                        cursor: "pointer",
                        transition: "background-color 0.2s ease",
                      }}
                      onMouseEnter={(e) => {
                        (e.target as HTMLAnchorElement).style.backgroundColor = "var(--surface-soft)";
                      }}
                      onMouseLeave={(e) => {
                        (e.target as HTMLAnchorElement).style.backgroundColor = "transparent";
                      }}
                    >
                      E-mail
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {aoVoltar && (
          <div style={{ textAlign: "center", marginTop: "2rem" }}>
            <button
              type="button"
              onClick={aoVoltar}
              style={{
                padding: "0.75rem 2rem",
                backgroundColor: "var(--surface)",
                border: `1px solid var(--border)`,
                borderRadius: "6px",
                color: "var(--text-primary)",
                fontWeight: 600,
                fontSize: "0.95rem",
                cursor: "pointer",
                transition: "background-color 0.2s ease",
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLButtonElement).style.backgroundColor = "var(--surface-soft)";
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLButtonElement).style.backgroundColor = "var(--surface)";
              }}
            >
              Voltar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
