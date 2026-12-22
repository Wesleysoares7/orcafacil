import { useState, type FormEvent, useRef, useEffect } from "react";
import { CampoTexto } from "./components/CampoTexto";
import { MascoteOrcaFacil, IconeGoogle } from "./components/MascoteOrcaFacil";
import { useToast } from "./components/ToastProvider";
import { supabase } from "./supabase";

export default function Login() {
  const toast = useToast();
  const [modoCadastro, setModoCadastro] = useState(false);
  const [esqueceuSenha, setEsqueceuSenha] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [digitandoSenha, setDigitandoSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [mascoteTonto, setMascoteTonto] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function trocarModo(paraCadastro: boolean) {
    if (timerRef.current) clearTimeout(timerRef.current);
    setMascoteTonto(true);
    timerRef.current = setTimeout(() => setMascoteTonto(false), 2800);
    setEsqueceuSenha(false);
    setSenha("");
    setConfirmarSenha("");
    setModoCadastro(paraCadastro);
  }

  async function entrar(e: FormEvent) {
    e.preventDefault();
    const emailLimpo = email.trim();
    if (!emailLimpo || senha.length < 6) {
      toast.erro("Informe seu e-mail e uma senha com pelo menos 6 caracteres.");
      return;
    }

    setCarregando(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: emailLimpo,
      password: senha,
    });
    setCarregando(false);

    if (error) {
      toast.erro(error.message);
    }
  }

  async function cadastrar(e: FormEvent) {
    e.preventDefault();
    const emailLimpo = email.trim();
    if (!emailLimpo) {
      toast.erro("Informe um e-mail válido.");
      return;
    }
    if (senha.length < 6) {
      toast.erro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (senha !== confirmarSenha) {
      toast.erro("As duas senhas não coincidem. Digite novamente.");
      return;
    }

    setCarregando(true);
    const { error } = await supabase.auth.signUp({
      email: emailLimpo,
      password: senha,
    });
    setCarregando(false);

    if (error) {
      toast.erro(error.message);
      return;
    }

    toast.sucesso("Conta criada com sucesso!");
  }

  async function recuperarSenha(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      toast.erro("Informe um e-mail válido.");
      return;
    }

    setCarregando(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    setCarregando(false);

    if (error) {
      toast.erro(error.message);
      return;
    }
    toast.sucesso("Enviamos um link de recuperação para seu e-mail.");
  }

  async function entrarComGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) toast.erro(error.message);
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
        .auth-form-slot .campo-texto-senha {
          margin-bottom: 0.75rem;
        }
        .auth-form-slot .campo-texto-senha .auth-input {
          margin-bottom: 0;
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
          @keyframes giroMobileIda {
            0% {
              transform: rotateY(0deg);
            }
            100% {
              transform: rotateY(360deg);
            }
          }
          @keyframes giroMobileVolta {
            0% {
              transform: rotateY(0deg);
            }
            100% {
              transform: rotateY(-360deg);
            }
          }
          .auth-shell {
            grid-template-columns: 1fr;
            min-height: auto;
            max-width: 420px;
            transform: rotateY(0deg);
            animation: giroMobileVolta 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .auth-shell.is-cadastro {
            transform: rotateY(0deg);
            animation: giroMobileIda 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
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
            <MascoteOrcaFacil
              escondendoSenha={digitandoSenha}
              tonto={mascoteTonto}
            />
            <h1>OrçaFácil</h1>
          </div>

          <form onSubmit={cadastrar}>
            <CampoTexto
              className="auth-input"
              type="email"
              placeholder="Seu melhor e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <CampoTexto
              className="auth-input"
              type="password"
              placeholder="Crie uma senha (mín. 6)"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              onFocus={() => setDigitandoSenha(true)}
              onBlur={() => setDigitandoSenha(false)}
            />
            <CampoTexto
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
            <MascoteOrcaFacil
              escondendoSenha={digitandoSenha}
              tonto={mascoteTonto}
            />
            <h1>OrçaFácil</h1>
          </div>

          <form onSubmit={esqueceuSenha ? recuperarSenha : entrar}>
            <CampoTexto
              className="auth-input"
              type="email"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {!esqueceuSenha && (
              <CampoTexto
                className="auth-input"
                type="password"
                placeholder="Senha (mín. 6)"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                onFocus={() => setDigitandoSenha(true)}
                onBlur={() => setDigitandoSenha(false)}
              />
            )}
            <button
              type="submit"
              className="auth-btn-main"
              disabled={carregando}
            >
              {esqueceuSenha
                ? carregando
                  ? "Enviando..."
                  : "Enviar link de recuperação"
                : carregando
                  ? "Entrando..."
                  : "Entrar"}
            </button>
          </form>

          <p className="auth-switch-text">
            <button
              type="button"
              className="auth-switch-link"
              onClick={() => setEsqueceuSenha((atual) => !atual)}
              disabled={carregando}
            >
              {esqueceuSenha ? "Voltar para entrar" : "Esqueci minha senha"}
            </button>
          </p>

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
