import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  Fingerprint,
  Headset,
  QrCode,
  ShieldCheck,
  Activity,
  HeartPulse,
} from "lucide-react";
import AuthService from "../../master-data/services/auth.service";
import MessageModal from "../utils/MessageModal";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { actualizarDatosGlobales } = useAuth();

  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem("miclinica_saved_user") || "";
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [rememberUser, setRememberUser] = useState(() => {
    try {
      return Boolean(localStorage.getItem("miclinica_saved_user"));
    } catch {
      return false;
    }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoModal, setInfoModal] = useState({ open: false, text: "" });
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 860 : true
  );

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 860);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const cleanUser = email.trim();
      const response = await AuthService.login(cleanUser, password);

      if (response && (response.jwtToken || response.token)) {
        try {
          if (rememberUser) {
            localStorage.setItem("miclinica_saved_user", cleanUser);
          } else {
            localStorage.removeItem("miclinica_saved_user");
          }
        } catch {
          // Ignorar restricciones de almacenamiento
        }

        await actualizarDatosGlobales();
        navigate("/", { replace: true });
      }
    } catch (err) {
      const statusCode = err?.response?.status;
      let mensajeParaUsuario = "";

      if (statusCode === 401) {
        mensajeParaUsuario =
          "La contraseña o el usuario son incorrectos. Por favor, verifica tus datos.";
      } else if (statusCode === 403) {
        mensajeParaUsuario =
          "Tu cuenta está desactivada o no tienes permisos para acceder. Contacta al administrador.";
      } else if (statusCode === 404) {
        mensajeParaUsuario = "El usuario ingresado no existe.";
      } else if (statusCode >= 500) {
        mensajeParaUsuario =
          "Tenemos problemas con nuestro servidor. Inténtalo más tarde.";
      } else {
        mensajeParaUsuario =
          "No se pudo conectar con el servidor. Revisa tu conexión a internet.";
      }

      setErrorMessage(mensajeParaUsuario);
      setShowErrorModal(true);
      AuthService.logout();
    } finally {
      setLoading(false);
    }
  };

  const abrirAccesoRapido = (tipo) => {
    if (tipo === "clave") {
      setInfoModal({
        open: true,
        text: "Para restablecer tu clave profesional, comunícate con el administrador de TI de tu establecimiento o escribe a soporte.",
      });
    } else if (tipo === "biometrico") {
      setInfoModal({
        open: true,
        text: "El acceso con huella / token digital estará disponible una vez vinculada tu credencial médica.",
      });
    } else if (tipo === "soporte") {
      setInfoModal({
        open: true,
        text: "Mesa de Ayuda MiClinica 360: atención técnica para personal asistencial y administrativo.",
      });
    }
  };

  const renderFormulario = () => (
    <form
      onSubmit={handleLogin}
      style={{
        width: "100%",
        maxWidth: isDesktop ? "390px" : "420px",
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: "4px" }}>
        <h2
          style={{
            margin: 0,
            fontSize: isDesktop ? "24px" : "21px",
            fontWeight: 700,
            color: "#0F172A",
            letterSpacing: "-0.02em",
          }}
        >
          {isDesktop ? "Iniciar Sesión" : "Ingresa tus credenciales"}
        </h2>
        <p
          style={{
            margin: "4px 0 0 0",
            fontSize: "13px",
            color: "#64748B",
          }}
        >
          {isDesktop
            ? "Ingresa tus credenciales profesionales para acceder"
            : "Accede a tu cuenta profesional"}
        </p>
      </div>

      {/* CAMPO USUARIO */}
      <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
        <label
          htmlFor="login-username"
          style={{
            fontSize: "12.5px",
            fontWeight: 600,
            color: "#334155",
          }}
        >
          Usuario / DNI
        </label>
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
          }}
        >
          <User
            size={17}
            color="#64748B"
            style={{
              position: "absolute",
              left: "13px",
              pointerEvents: "none",
            }}
          />
          <input
            id="login-username"
            type="text"
            name="username"
            placeholder="Nombre de Usuario"
            aria-label="Nombre de Usuario"
            value={email}
            onChange={(e) => setEmail(e.target.value.replace(/\s+/g, ""))}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            disabled={loading}
            required
            style={{
              width: "100%",
              height: "44px",
              padding: "0 14px 0 40px",
              borderRadius: "11px",
              border: "1px solid #CBD5E1",
              backgroundColor: "#F8FAFC",
              fontSize: "14px",
              color: "#0F172A",
              outline: "none",
              boxSizing: "border-box",
            }}
          />
        </div>
      </div>

      {/* CAMPO CONTRASEÑA */}
      <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
        <label
          htmlFor="login-password"
          style={{
            fontSize: "12.5px",
            fontWeight: 600,
            color: "#334155",
          }}
        >
          Contraseña
        </label>
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Lock
            size={17}
            color="#64748B"
            style={{
              position: "absolute",
              left: "13px",
              pointerEvents: "none",
            }}
          />
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="••••••••"
            aria-label="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            disabled={loading}
            required
            style={{
              width: "100%",
              height: "44px",
              padding: "0 76px 0 40px",
              borderRadius: "11px",
              border: "1px solid #CBD5E1",
              backgroundColor: "#F8FAFC",
              fontSize: "14px",
              color: "#0F172A",
              outline: "none",
              boxSizing: "border-box",
            }}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={loading}
            aria-label={
              showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
            }
            style={{
              position: "absolute",
              right: "10px",
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              background: "transparent",
              border: "none",
              color: "#0066EE",
              fontSize: "12.5px",
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              padding: "4px 6px",
            }}
          >
            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            <span>{showPassword ? "Ocultar" : "Ver"}</span>
          </button>
        </div>
      </div>

      {/* RECORDAR USUARIO Y OLVIDASTE CLAVE (ESCRITORIO) */}
      {isDesktop && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "12.5px",
            color: "#475569",
          }}
        >
          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              cursor: "pointer",
              userSelect: "none",
            }}
          >
            <input
              type="checkbox"
              checked={rememberUser}
              onChange={(e) => setRememberUser(e.target.checked)}
              style={{ accentColor: "#0066EE", cursor: "pointer" }}
            />
            <span>Recordar usuario</span>
          </label>

          <button
            type="button"
            onClick={() => abrirAccesoRapido("clave")}
            style={{
              background: "transparent",
              border: "none",
              color: "#0066EE",
              fontWeight: 600,
              fontSize: "12.5px",
              cursor: "pointer",
              padding: 0,
            }}
          >
            ¿Olvidaste tu clave?
          </button>
        </div>
      )}

      {/* BOTÓN INGRESAR */}
      <button
        type="submit"
        disabled={loading}
        style={{
          width: "100%",
          height: "46px",
          marginTop: "2px",
          borderRadius: "12px",
          border: "none",
          background: loading
            ? "#93C5FD"
            : "linear-gradient(135deg, #0070F3 0%, #0055CC 100%)",
          color: "#FFFFFF",
          fontSize: "15px",
          fontWeight: 600,
          cursor: loading ? "not-allowed" : "pointer",
          boxShadow: "0 6px 16px rgba(0, 102, 238, 0.25)",
          transition: "transform 0.12s ease, box-shadow 0.12s ease",
        }}
      >
        {loading ? "Cargando..." : "Ingresar"}
      </button>

      {/* ACCESO BIOMÉTRICO EN ESCRITORIO */}
      {isDesktop && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            marginTop: "2px",
            fontSize: "12.5px",
            color: "#64748B",
          }}
        >
          <span>o accede con</span>
          <button
            type="button"
            onClick={() => abrirAccesoRapido("biometrico")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: "5px 10px",
              borderRadius: "8px",
              border: "1px solid #E2E8F0",
              backgroundColor: "#F8FAFC",
              color: "#1E293B",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <Fingerprint size={14} color="#0066EE" />
            <span>Huella / Token Digital</span>
          </button>
        </div>
      )}

      {/* ENLACES INFERIORES */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "6px",
          marginTop: "4px",
        }}
      >
        {!isDesktop && (
          <button
            type="button"
            onClick={() => abrirAccesoRapido("clave")}
            style={{
              background: "transparent",
              border: "none",
              color: "#0066EE",
              fontWeight: 600,
              fontSize: "13px",
              cursor: "pointer",
              padding: "2px 4px",
            }}
          >
            ¿Olvidaste tu clave?
          </button>
        )}

        <p
          style={{
            margin: 0,
            fontSize: "13px",
            color: "#475569",
            textAlign: "center",
          }}
        >
          ¿No tienes una cuenta?{" "}
          <Link
            to="/signup"
            style={{
              color: "#0066EE",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Regístrate aquí
          </Link>
        </p>

        <p
          style={{
            margin: "4px 0 0 0",
            fontSize: "11px",
            color: "#94A3B8",
            textAlign: "center",
          }}
        >
          Miclinica 360 v.1.2 20261218-L1
        </p>
      </div>
    </form>
  );

  return (
    <div
      style={{
        minHeight: "100dvh",
        width: "100%",
        maxWidth: "100%",
        overflowX: "clip",
        fontFamily:
          "'Inter', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        backgroundColor: isDesktop ? "#F1F5F9" : "#0055CC",
        display: "flex",
        flexDirection: isDesktop ? "row" : "column",
        boxSizing: "border-box",
      }}
    >
      {isDesktop ? (
        /* ================= VISTA ESCRITORIO (SPLIT SCREEN) ================= */
        <>
          {/* PANEL IZQUIERDO AZUL INSTITUCIONAL */}
          <div
            style={{
              flex: "0 0 47%",
              background:
                "linear-gradient(155deg, #0072F5 0%, #004BB5 55%, #003580 100%)",
              color: "#FFFFFF",
              padding: "40px 44px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              position: "relative",
              overflow: "hidden",
              boxSizing: "border-box",
            }}
          >
            {/* Marca superior */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "12px",
                  backgroundColor: "rgba(255, 255, 255, 0.16)",
                  border: "1px solid rgba(255, 255, 255, 0.25)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <HeartPulse size={24} color="#FFFFFF" />
              </div>
              <div>
                <div
                  style={{
                    fontSize: "24px",
                    fontWeight: 700,
                    letterSpacing: "-0.02em",
                    lineHeight: 1.1,
                  }}
                >
                  MiClinica
                </div>
                <div
                  style={{
                    fontSize: "13px",
                    color: "rgba(255, 255, 255, 0.85)",
                    marginTop: "2px",
                  }}
                >
                  Atención y gestión clínica ambulatoria
                </div>
              </div>
            </div>

            {/* Centro visual clínico (Tarjeta Credencial + Indicadores) */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "18px",
                margin: "24px 0",
              }}
            >
              <div
                style={{
                  width: "260px",
                  padding: "20px",
                  borderRadius: "20px",
                  backgroundColor: "rgba(255, 255, 255, 0.12)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255, 255, 255, 0.24)",
                  boxShadow: "0 20px 40px rgba(0, 20, 60, 0.25)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: "11px",
                    color: "rgba(255,255,255,0.85)",
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    <ShieldCheck size={14} /> HCE Interoperable
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <Activity size={14} /> RENHICE
                  </span>
                </div>

                <div
                  style={{
                    backgroundColor: "#FFFFFF",
                    padding: "14px",
                    borderRadius: "14px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <QrCode size={92} color="#004BB5" strokeWidth={1.75} />
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: 700,
                      color: "#004BB5",
                      letterSpacing: "0.04em",
                    }}
                  >
                    CREDENCIAL DIGITAL / MI CLINICA
                  </span>
                </div>
              </div>
            </div>

            {/* Accesos rápidos inferiores */}
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "12px",
                }}
              >
                <button
                  type="button"
                  onClick={() => abrirAccesoRapido("clave")}
                  style={quickActionDesktopStyle}
                >
                  <KeyRound size={20} color="#FFFFFF" />
                  <span>Olvidó su clave</span>
                </button>

                <button
                  type="button"
                  onClick={() => abrirAccesoRapido("biometrico")}
                  style={quickActionDesktopStyle}
                >
                  <Fingerprint size={20} color="#FFFFFF" />
                  <span>Acceso Biométrico</span>
                </button>

                <button
                  type="button"
                  onClick={() => abrirAccesoRapido("soporte")}
                  style={quickActionDesktopStyle}
                >
                  <Headset size={20} color="#FFFFFF" />
                  <span>Soporte Técnico</span>
                </button>
              </div>

              <p
                style={{
                  margin: 0,
                  textAlign: "center",
                  fontSize: "12.5px",
                  color: "rgba(255, 255, 255, 0.85)",
                }}
              >
                Transformando la atención médica ambulatoria con seguridad y rapidez
              </p>
            </div>
          </div>

          {/* PANEL DERECHO CON FORMULARIO */}
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "32px 24px",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                width: "100%",
                maxWidth: "450px",
                backgroundColor: "#FFFFFF",
                borderRadius: "20px",
                padding: "36px 34px",
                boxShadow: "0 12px 32px rgba(15, 23, 42, 0.07)",
                border: "1px solid #E2E8F0",
                boxSizing: "border-box",
              }}
            >
              {renderFormulario()}
            </div>
          </div>
        </>
      ) : (
        /* ================= VISTA MÓVIL (ESTILO YAPE) ================= */
        <>
          {/* BLOQUE SUPERIOR AZUL */}
          <div
            style={{
              background:
                "linear-gradient(180deg, #0066EE 0%, #004BB5 100%)",
              color: "#FFFFFF",
              padding:
                "calc(20px + env(safe-area-inset-top, 0px)) 20px 24px 20px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "16px",
              boxSizing: "border-box",
            }}
          >
            {/* Logo y subtítulo */}
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
              >
                <HeartPulse size={26} color="#FFFFFF" />
                <span
                  style={{
                    fontSize: "24px",
                    fontWeight: 700,
                    letterSpacing: "-0.02em",
                  }}
                >
                  MiClinica
                </span>
              </div>
              <div
                style={{
                  fontSize: "12.5px",
                  color: "rgba(255, 255, 255, 0.88)",
                  marginTop: "2px",
                }}
              >
                Atención y gestión clínica ambulatoria
              </div>
            </div>

            {/* Tarjeta QR Credencial */}
            <div
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: "16px",
                padding: "12px 18px",
                boxShadow: "0 10px 24px rgba(0, 24, 72, 0.24)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <QrCode size={84} color="#004BB5" strokeWidth={1.8} />
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  color: "#004BB5",
                  letterSpacing: "0.04em",
                }}
              >
                CREDENCIAL DIGITAL / MI CLINICA
              </span>
            </div>

            {/* 3 Accesos Rápidos estilo Yape */}
            <div
              style={{
                width: "100%",
                maxWidth: "360px",
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "10px",
              }}
            >
              <button
                type="button"
                onClick={() => abrirAccesoRapido("clave")}
                style={quickActionMobileStyle}
              >
                <KeyRound size={20} color="#FFFFFF" />
                <span>Olvidó clave</span>
              </button>

              <button
                type="button"
                onClick={() => abrirAccesoRapido("biometrico")}
                style={quickActionMobileStyle}
              >
                <Fingerprint size={20} color="#FFFFFF" />
                <span>Acceso Biométrico</span>
              </button>

              <button
                type="button"
                onClick={() => abrirAccesoRapido("soporte")}
                style={quickActionMobileStyle}
              >
                <Headset size={20} color="#FFFFFF" />
                <span>Soporte / Ayuda</span>
              </button>
            </div>
          </div>

          {/* HOJA INFERIOR BLANCA CON ESQUINAS REDONDEADAS */}
          <div
            style={{
              flex: 1,
              backgroundColor: "#FFFFFF",
              borderTopLeftRadius: "28px",
              borderTopRightRadius: "28px",
              padding:
                "24px 20px calc(24px + env(safe-area-inset-bottom, 0px)) 20px",
              boxShadow: "0 -6px 24px rgba(0, 20, 60, 0.14)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              boxSizing: "border-box",
            }}
          >
            {renderFormulario()}
          </div>
        </>
      )}

      {showErrorModal && (
        <MessageModal
          message={errorMessage}
          onClose={() => setShowErrorModal(false)}
          type="error"
        />
      )}

      {infoModal.open && (
        <MessageModal
          message={infoModal.text}
          onClose={() => setInfoModal({ open: false, text: "" })}
          type="info"
        />
      )}
    </div>
  );
};

const quickActionMobileStyle = {
  backgroundColor: "rgba(255, 255, 255, 0.14)",
  border: "1px solid rgba(255, 255, 255, 0.24)",
  borderRadius: "12px",
  padding: "10px 6px",
  color: "#FFFFFF",
  fontSize: "11px",
  fontWeight: 500,
  lineHeight: 1.2,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "6px",
  cursor: "pointer",
  textAlign: "center",
};

const quickActionDesktopStyle = {
  backgroundColor: "rgba(255, 255, 255, 0.12)",
  border: "1px solid rgba(255, 255, 255, 0.22)",
  borderRadius: "12px",
  padding: "14px 10px",
  color: "#FFFFFF",
  fontSize: "12px",
  fontWeight: 500,
  lineHeight: 1.25,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
  cursor: "pointer",
  textAlign: "center",
};

export default Login;