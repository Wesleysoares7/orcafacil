import { useState, useRef, useEffect } from "react";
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
      const dist = Math.min(4, Math.hypot(e.clientX - cx, e.clientY - cy) / 35);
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
      width="112"
      height="96"
      viewBox="0 0 112 96"
      aria-hidden="true"
      style={{ display: "block", margin: "0 auto 8px" }}
    >
      <circle
        cx="56"
        cy="54"
        r="30"
        fill="#fde2c4"
        stroke="#1e293b"
        strokeWidth="2.5"
      />
      <path
        d="M24 44 C24 22, 88 22, 88 44 Z"
        fill="#2563eb"
        stroke="#1e293b"
        strokeWidth="2.5"
      />
      <rect x="49" y="21" width="14" height="17" rx="4" fill="#60a5fa" />
      <rect
        x="18"
        y="41"
        width="76"
        height="7"
        rx="3.5"
        fill="#1d4ed8"
        stroke="#1e293b"
        strokeWidth="2.5"
      />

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
          <circle
            cx="45"
            cy="55"
            r="7"
            fill="#ffffff"
            stroke="#1e293b"
            strokeWidth="2"
          />
          <circle
            cx="67"
            cy="55"
            r="7"
            fill="#ffffff"
            stroke="#1e293b"
            strokeWidth="2"
          />
          <circle cx={45 + olhar.x} cy={55 + olhar.y} r="3.2" fill="#0f172a" />
          <circle cx={67 + olhar.x} cy={55 + olhar.y} r="3.2" fill="#0f172a" />
        </>
      )}

      <path
        d="M47 69 Q56 75 65 69"
        fill="none"
        stroke="#1e293b"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      <g
        style={{
          transform: escondendoSenha ? "translateY(-18px)" : "translateY(0px)",
          transition: "transform 0.2s ease",
        }}
      >
        <rect
          x="33"
          y="66"
          width="18"
          height="14"
          rx="7"
          fill="#fde2c4"
          stroke="#1e293b"
          strokeWidth="2.2"
        />
        <rect
          x="61"
          y="66"
          width="18"
          height="14"
          rx="7"
          fill="#fde2c4"
          stroke="#1e293b"
          strokeWidth="2.2"
        />
      </g>
    </svg>
  );
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [digitandoSenha, setDigitandoSenha] = useState(false);

  async function autenticar(novo: boolean) {
    const dados = { email, password: senha };
    const { error } = novo
      ? await supabase.auth.signUp(dados)
      : await supabase.auth.signInWithPassword(dados);
    if (error) alert(error.message);
  }

  async function entrarComGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) alert(error.message);
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "var(--bg-light)",
        padding: "1rem",
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          maxWidth: "400px",
          padding: "28px",
          borderRadius: "14px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
          width: "100%",
        }}
      >
        <MascoteOrcaFacil escondendoSenha={digitandoSenha} />

        <h1
          style={{
            fontSize: "1.875rem",
            fontWeight: "bold",
            marginBottom: "1.5rem",
            color: "var(--text-primary)",
          }}
        >
          OrçaFácil
        </h1>

        <input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ marginBottom: "1rem" }}
        />

        <input
          type="password"
          placeholder="Senha (mín. 6)"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          style={{ marginBottom: "1rem" }}
          onFocus={() => setDigitandoSenha(true)}
          onBlur={() => setDigitandoSenha(false)}
        />

        <button
          onClick={() => autenticar(false)}
          className="button-primary"
          style={{ width: "100%", marginBottom: "0.75rem" }}
        >
          Entrar
        </button>

        <button
          onClick={() => autenticar(true)}
          className="button-secondary"
          style={{ width: "100%", marginBottom: "1rem" }}
        >
          Criar conta
        </button>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginBottom: "1rem",
            gap: "0.5rem",
          }}
        >
          <div style={{ flex: 1, height: "1px", backgroundColor: "#e2e8f0" }} />
          <span
            style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}
          >
            ou
          </span>
          <div style={{ flex: 1, height: "1px", backgroundColor: "#e2e8f0" }} />
        </div>

        <button
          onClick={entrarComGoogle}
          style={{
            width: "100%",
            backgroundColor: "#FFFFFF",
            border: "1px solid #dadce0",
            color: "#3c4043",
            borderRadius: "8px",
            height: "44px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            cursor: "pointer",
            fontWeight: "500",
            fontSize: "0.875rem",
            transition: "background-color 0.2s",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = "#f8f9fa")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "#FFFFFF")
          }
        >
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
          Entrar com Google
        </button>
      </div>
    </main>
  );
}
