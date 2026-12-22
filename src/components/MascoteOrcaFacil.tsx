import { useState, useRef, useEffect } from "react";

export function MascoteOrcaFacil({ escondendoSenha }: { escondendoSenha: boolean }) {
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

export function IconeGoogle() {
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

