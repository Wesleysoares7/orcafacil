import { useState, useRef, useEffect, type FormEvent } from "react";
import { supabase } from "./supabase";

function MascoteOrcaFacil({ escondendoSenha }: { escondendoSenha: boolean }) {
  const [olhar, setOlhar] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const mover = (e: MouseEvent) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const angulo = Math.atan2(e.clientY - cy, e.clientX - cx);
      const dist = Math.min(
        3.4,
        Math.hypot(e.clientX - cx, e.clientY - cy) / 38,
      );
      setOlhar({
        x: Math.cos(angulo) * dist,
        y: Math.sin(angulo) * dist,
      });
    };
    window.addEventListener("mousemove", mover);
    return () => window.removeEventListener("mousemove", mover);
  }, []);

  return (
    <svg
      ref={svgRef}
      width="62"
      height="54"
      viewBox="0 0 112 96"
      aria-hidden="true"
      style={{ display: "block", flexShrink: 0 }}
    >
      {/* Orelhas e costeletas */}
      <circle
        cx="25"
        cy="56"
        r="7"
        fill="#fde2c4"
        stroke="#1e293b"
        strokeWidth="2.4"
      />
      <circle
        cx="87"
        cy="56"
        r="7"
        fill="#fde2c4"
        stroke="#1e293b"
        strokeWidth="2.4"
      />
      <rect x="26" y="45" width="7" height="15" rx="3" fill="#4b2e19" />
      <rect x="79" y="45" width="7" height="15" rx="3" fill="#4b2e19" />

      {/* Rosto */}
      <circle
        cx="56"
        cy="56"
        r="29"
        fill="#fde2c4"
        stroke="#1e293b"
        strokeWidth="2.5"
      />

      {/* Boné azul estilo encanador */}
      <path
        d="M22 42 C22 14, 90 14, 90 42 Z"
        fill="#2563eb"
        stroke="#1e293b"
        strokeWidth="2.5"
      />
      <circle
        cx="56"
        cy="28"
        r="10"
        fill="#ffffff"
        stroke="#1e293b"
        strokeWidth="2"
      />
      <text
        x="56"
        y="32"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#1d4ed8"
        fontFamily="system-ui, sans-serif"
      >
        O
      </text>
      <path
        d="M17 42 Q56 35 95 42 Q95 48 56 46 Q17 48 17 42 Z"
        fill="#1d4ed8"
        stroke="#1e293b"
        strokeWidth="2.4"
      />

      {/* Sobrancelhas */}
      <path
        d="M37 48 Q44 45 50 48"
        fill="none"
        stroke="#4b2e19"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M62 48 Q68 45 75 48"
        fill="none"
        stroke="#4b2e19"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Olhos */}
      {escondendoSenha ? (
        <>
          <path
            d="M39 56 Q45 51 51 56"
            fill="none"
            stroke="#1e293b"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M61 56 Q67 51 73 56"
            fill="none"
            stroke="#1e293b"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <ellipse
            cx="45"
            cy="56"
            rx="6.5"
            ry="7.8"
            fill="#ffffff"
            stroke="#1e293b"
            strokeWidth="2"
          />
          <ellipse
            cx="67"
            cy="56"
            rx="6.5"
            ry="7.8"
            fill="#ffffff"
            stroke="#1e293b"
            strokeWidth="2"
          />
          <circle cx={45 + olhar.x} cy={56 + olhar.y} r="3.4" fill="#1d4ed8" />
          <circle cx={67 + olhar.x} cy={56 + olhar.y} r="3.4" fill="#1d4ed8" />
          <circle cx={45 + olhar.x} cy={56 + olhar.y} r="1.9" fill="#0f172a" />
          <circle cx={67 + olhar.x} cy={56 + olhar.y} r="1.9" fill="#0f172a" />
        </>
      )}

      {/* Bigode cheio */}
      <path
        d="M34 69 C36 63, 45 63, 56 67 C67 63, 76 63, 78 69 C75 76, 67 74, 62 72 C59 75, 53 75, 50 72 C45 74, 37 76, 34 69 Z"
        fill="#3b2314"
        stroke="#1e293b"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Nariz redondo */}
      <ellipse
        cx="56"
        cy="63"
        rx="8.5"
        ry="6.8"
        fill="#f7c89c"
        stroke="#1e293b"
        strokeWidth="2.3"
      />

      {/* Luvas brancas que sobem ao digitar a senha */}
      <g
        style={{
          transform: escondendoSenha ? "translateY(-19px)" : "translateY(4px)",
          transition: "transform 0.2s ease",
        }}
      >
        <rect
          x="33"
          y="71"
          width="18"
          height="13"
          rx="6.5"
          fill="#ffffff"
          stroke="#1e293b"
          strokeWidth="2.2"
        />
        <rect
          x="61"
          y="71"
          width="18"
          height="13"
          rx="6.5"
          fill="#ffffff"
          stroke="#1e293b"
          strokeWidth="2.2"
        />
      </g>
    </svg>
  );
}

function IconeGoogle() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 48 48"
      aria-hidden="true"
      style={{ display: "block", flexShrink: 0 }}
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export default function Login() {
  const [modoCadastro, setModoCadastro] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [digitandoSenha, setDigitandoSenha] = useState(false);
  const [aviso, setAviso] = useState<{
    tipo: "erro" | "ok";
    texto: string;
  } | null>(null);
  const [carregando, setCarregando] = useState(false);

  function trocarModo(paraCadastro: boolean) {
    setAviso(null);
    setSenha("");
    setConfirmarSenha("");
    setModoCadastro(paraCadastro);
  }

  async function entrar(e: FormEvent) {
    e.preventDefault();
    setAviso(null);
    const emailLimpo = email.trim();
    if (!emailLimpo || senha.length < 6) {
      setAviso({
        tipo: "erro",
        texto: "Informe seu e-mail e uma senha com pelo menos 6 caracteres.",
      });
      return;
    }

    setCarregando(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: emailLimpo,
      password: senha,
    });
    setCarregando(false);

    if (error) {
      setAviso({ tipo: "erro", texto: error.message });
    }
  }

  async function cadastrar(e: FormEvent) {
    e.preventDefault();
    setAviso(null);
    const emailLimpo = email.trim();
    if (!emailLimpo) {
      setAviso({ tipo: "erro", texto: "Informe um e-mail válido." });
      return;
    }
    if (senha.length < 6) {
      setAviso({
        tipo: "erro",
        texto: "A senha precisa ter pelo menos 6 caracteres.",
      });
      return;
    }
    if (senha !== confirmarSenha) {
      setAviso({
        tipo: "erro",
        texto: "As duas senhas não coincidem. Digite novamente.",
      });
      return;
    }

    setCarregando(true);
    const { error } = await supabase.auth.signUp({
      email: emailLimpo,
      password: senha,
    });
    setCarregando(false);

    if (error) {
      setAviso({ tipo: "erro", texto: error.message });
      return;
    }

    setAviso({
      tipo: "ok",
      texto: "Conta criada! Confira seu e-mail se a confirmação estiver ativa.",
    });
  }

  async function entrarComGoogle() {
    setAviso(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) setAviso({ tipo: "erro", texto: error.message });
  }

  return (
    <main className="auth-page">
      <style>{`
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-light, #f1f5f9);
          padding: 1rem;
        }
        .auth-shell {
          position: relative;
          width: 100%;
          max-width: 860px;
          min-height: 500px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);
          overflow: hidden;
          display: grid;
          grid-template-columns: 1fr 1fr;
          perspective: 1200px;
        }
        .auth-form-slot {
          padding: 36px 32px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          transition: opacity 0.4s ease, transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .auth-form-slot.hidden-slot {
          opacity: 0;
          pointer-events: none;
          transform: rotateY(-12deg) scale(0.96);
        }
        .auth-form-slot.active-slot {
          opacity: 1;
          pointer-events: auto;
          transform: rotateY(0deg) scale(1);
        }
        .auth-brand {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin-bottom: 1.25rem;
        }
        .auth-brand h1 {
          margin: 0;
          font-size: 1.75rem;
          font-weight: 700;
          color: var(--text-primary, #0f172a);
        }
        .auth-input {
          width: 100%;
          box-sizing: border-box;
          margin-bottom: 0.75rem;
          padding: 11px 12px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          font-size: 0.92rem;
        }
        .auth-btn-main {
          width: 100%;
          height: 44px;
          border: none;
          border-radius: 8px;
          background: #1d4ed8;
          color: #ffffff;
          font-weight: 600;
          font-size: 0.92rem;
          cursor: pointer;
          margin-top: 0.25rem;
        }
        .auth-btn-main:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .auth-google-btn {
          width: 100%;
          height: 44px;
          background: #ffffff;
          border: 1px solid #dadce0;
          color: #3c4043;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          cursor: pointer;
          font-weight: 500;
          font-size: 0.875rem;
        }
        .auth-google-btn:hover {
          background: #f8f9fa;
        }
        .auth-divider {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin: 0.9rem 0;
          color: #64748b;
          font-size: 0.82rem;
        }
        .auth-divider::before,
        .auth-divider::after {
          content: "";
          flex: 1;
          height: 1px;
          background: #e2e8f0;
        }
        .auth-switch-text {
          margin: 1rem 0 0;
          text-align: center;
          font-size: 0.86rem;
          color: #475569;
        }
        .auth-switch-link {
          background: none;
          border: none;
          padding: 0;
          color: #1d4ed8;
          font-weight: 600;
          cursor: pointer;
          text-decoration: underline;
        }
        .auth-alert {
          padding: 10px 12px;
          border-radius: 8px;
          font-size: 0.82rem;
          margin-bottom: 0.85rem;
        }
        .auth-alert.erro {
          background: #fef2f2;
          color: #b91c1c;
          border: 1px solid #fecaca;
        }
        .auth-alert.ok {
          background: #f0fdf4;
          color: #15803d;
          border: 1px solid #bbf7d0;
        }
        .auth-banner {
          position: absolute;
          top: 0;
          left: 0;
          width: 50%;
          height: 100%;
          background: linear-gradient(145deg, #1e3a8a 0%, #2563eb 100%);
          color: #ffffff;
          padding: 40px 34px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: center;
          transform-style: preserve-3d;
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
          transform: translateX(0%) rotateY(0deg);
          z-index: 2;
        }
        .auth-shell.is-cadastro .auth-banner {
          transform: translateX(100%) rotateY(360deg);
        }
        .auth-banner h2 {
          margin: 0 0 0.75rem;
          font-size: 1.6rem;
          line-height: 1.25;
        }
        .auth-banner p {
          margin: 0 0 1.5rem;
          font-size: 0.94rem;
          line-height: 1.55;
          color: #dbeafe;
        }
        .auth-banner-btn {
          align-self: flex-start;
          padding: 10px 20px;
          border-radius: 8px;
          border: 1.5px solid rgba(255, 255, 255, 0.85);
          background: transparent;
          color: #ffffff;
          font-weight: 600;
          font-size: 0.88rem;
          cursor: pointer;
        }
        .auth-banner-btn:hover {
          background: rgba(255, 255, 255, 0.14);
        }
        @media (max-width: 720px) {
          .auth-shell {
            grid-template-columns: 1fr;
            min-height: auto;
            max-width: 420px;
          }
          .auth-banner {
            position: static;
            width: 100%;
            height: auto;
            transform: none !important;
            padding: 24px;
            order: -1;
          }
          .auth-form-slot.hidden-slot {
            display: none;
          }
          .auth-form-slot {
            padding: 26px 22px;
          }
        }
      `}</style>

      <section className={`auth-shell ${modoCadastro ? "is-cadastro" : ""}`}>
        <div
          className={`auth-form-slot ${modoCadastro ? "active-slot" : "hidden-slot"}`}
        >
          <div className="auth-brand">
            <MascoteOrcaFacil escondendoSenha={digitandoSenha} />
            <h1>OrçaFácil</h1>
          </div>

          {modoCadastro && aviso && (
            <div className={`auth-alert ${aviso.tipo}`}>{aviso.texto}</div>
          )}

          <form onSubmit={cadastrar}>
            <input
              className="auth-input"
              type="email"
              placeholder="Seu melhor e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              className="auth-input"
              type="password"
              placeholder="Crie uma senha (mín. 6)"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              onFocus={() => setDigitandoSenha(true)}
              onBlur={() => setDigitandoSenha(false)}
            />
            <input
              className="auth-input"
              type="password"
              placeholder="Confirme a senha"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              onFocus={() => setDigitandoSenha(true)}
              onBlur={() => setDigitandoSenha(false)}
            />
            <button
              type="submit"
              className="auth-btn-main"
              disabled={carregando}
            >
              {carregando ? "Criando..." : "Criar conta"}
            </button>
          </form>

          <p className="auth-switch-text">
            Já tem conta?{" "}
            <button
              type="button"
              className="auth-switch-link"
              onClick={() => trocarModo(false)}
            >
              Entrar
            </button>
          </p>
        </div>

        <div
          className={`auth-form-slot ${!modoCadastro ? "active-slot" : "hidden-slot"}`}
        >
          <div className="auth-brand">
            <MascoteOrcaFacil escondendoSenha={digitandoSenha} />
            <h1>OrçaFácil</h1>
          </div>

          {!modoCadastro && aviso && (
            <div className={`auth-alert ${aviso.tipo}`}>{aviso.texto}</div>
          )}

          <form onSubmit={entrar}>
            <input
              className="auth-input"
              type="email"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              className="auth-input"
              type="password"
              placeholder="Senha (mín. 6)"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              onFocus={() => setDigitandoSenha(true)}
              onBlur={() => setDigitandoSenha(false)}
            />
            <button
              type="submit"
              className="auth-btn-main"
              disabled={carregando}
            >
              {carregando ? "Entrando..." : "Entrar"}
            </button>
          </form>

          <div className="auth-divider">ou</div>

          <button
            type="button"
            className="auth-google-btn"
            onClick={entrarComGoogle}
          >
            <IconeGoogle />
            Entrar com Google
          </button>

          <p className="auth-switch-text">
            Ainda não usa o app?{" "}
            <button
              type="button"
              className="auth-switch-link"
              onClick={() => trocarModo(true)}
            >
              Cadastrar
            </button>
          </p>
        </div>

        <aside className="auth-banner">
          {!modoCadastro ? (
            <>
              <h2>Orçamentos claros que fecham mais rápido no WhatsApp.</h2>
              <p>
                Envie um link profissional com valor, prazo e validade. Seu
                cliente aprova em um clique e já recebe o Pix Copia e Cola sem
                troca infinita de áudios.
              </p>
              <button
                type="button"
                className="auth-banner-btn"
                onClick={() => trocarModo(true)}
              >
                Cadastrar grátis
              </button>
            </>
          ) : (
            <>
              <h2>
                Comece em menos de um minuto e controle o que está em aberto.
              </h2>
              <p>
                Acompanhe propostas enviadas, aprovadas e pagas em um único
                painel, com sua chave Pix salva para os próximos serviços.
              </p>
              <button
                type="button"
                className="auth-banner-btn"
                onClick={() => trocarModo(false)}
              >
                Já tenho conta
              </button>
            </>
          )}
        </aside>
      </section>
    </main>
  );
}
