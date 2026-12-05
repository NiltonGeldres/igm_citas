import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthService from "../../master-data/services/auth.service";
import Styles from "../../Styles";
import MessageModal from "../utils/MessageModal";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { actualizarDatosGlobales } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await AuthService.login(email.trim(), password);

      if (response && (response.jwtToken || response.token)) {
        await actualizarDatosGlobales();
        navigate("/", { replace: true });
      }
    } catch (err) {
      const statusCode = err?.response?.status;
      let mensajeParaUsuario = "";

      if (statusCode === 401) {
        mensajeParaUsuario =
          "La contraseña o el correo son incorrectos. Por favor, verifica tus datos.";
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

  return (
    <div
      style={{
        minHeight: "100dvh",
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        overflowX: "clip",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px 16px",
        boxSizing: "border-box",
        background:
          "radial-gradient(circle at top, rgba(13, 110, 253, 0.08), transparent 55%), #f1f5f9",
        ...(Styles?.loginContainer || {}),
      }}
    >
      <form
        onSubmit={handleLogin}
        style={{
          width: "100%",
          maxWidth: "420px",
          minWidth: 0,
          boxSizing: "border-box",
          ...(Styles?.loginForm || {}),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "14px",
            minWidth: 0,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              backgroundColor: "#e7f1ff",
              color: "#0d6efd",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            ♡
          </span>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontWeight: 700,
                color: "#0f172a",
                lineHeight: 1.2,
              }}
            >
              MiClinica
            </div>
            <div
              style={{
                fontSize: "0.8rem",
                color: "#64748b",
                lineHeight: 1.25,
              }}
            >
              Atención y gestión clínica ambulatoria
            </div>
          </div>
        </div>

        <h3 style={{ marginTop: 0, ...(Styles?.loginTitle || {}) }}>
          Iniciar Sesión
        </h3>

        <input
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
          style={{
            width: "100%",
            maxWidth: "100%",
            minWidth: 0,
            boxSizing: "border-box",
            ...(Styles?.loginInput || {}),
          }}
          required
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            width: "100%",
            maxWidth: "100%",
            minWidth: 0,
          }}
        >
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Contraseña"
            aria-label="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            disabled={loading}
            style={{
              width: "100%",
              maxWidth: "100%",
              minWidth: 0,
              boxSizing: "border-box",
              paddingRight: "68px",
              ...(Styles?.loginInput || {}),
            }}
            required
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
              background: "transparent",
              border: "none",
              color: "#0d6efd",
              fontSize: "0.82rem",
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              padding: "4px 6px",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {showPassword ? "Ocultar" : "Ver"}
          </button>
        </div>

        <button
          type="submit"
          style={{
            width: "100%",
            maxWidth: "100%",
            minWidth: 0,
            boxSizing: "border-box",
            ...(Styles?.loginButton || {}),
          }}
          disabled={loading}
        >
          {loading ? "Cargando..." : "Ingresar"}
        </button>

        <p style={Styles?.loginSignupText}>
          ¿No tienes una cuenta?{" "}
          <Link to="/signup" style={Styles?.loginSignupLink}>
            Regístrate aquí
          </Link>
        </p>

        <p style={Styles?.loginSignupTextVersion}>
          Miclinica 360 v.1.2 20261204-C2
        </p>
      </form>

      {showErrorModal && (
        <MessageModal
          message={errorMessage}
          onClose={() => setShowErrorModal(false)}
          type="error"
        />
      )}
    </div>
  );
};

export default Login;

/*

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthService from "../../master-data/services/auth.service";
import Styles from '../../Styles'; // Importa tus estilos globales
import MessageModal from '../utils/MessageModal'; // Importa el nuevo componente MessageModal
import {useAuth } from "../context/AuthContext"



const Login = () => {
  const navigate = useNavigate();
  const { actualizarDatosGlobales } = useAuth();    
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false); // Estado para el indicador de carga
  const [showErrorModal, setShowErrorModal] = useState(false); // Estado para el modal de error
  const [errorMessage, setErrorMessage] = useState(""); // Mensaje de error





  const handleLogin = async (e) => {

    e.preventDefault();

    setLoading(true);

    try {

       const response =  await AuthService.login(email, password);

      if (response && (response.jwtToken || response.token)) {

      //   if (response.jwtToken) {

              await actualizarDatosGlobales(); // <--- ESTO LLENA EL HEADER AL INSTANTE

              //navigate("/");

              navigate("/", { replace: true });              

       }        

       //  window.location.reload();

    } catch (err) {

        const statusCode = err.response?.status;

       

        let mensajeParaUsuario = "";



        if (statusCode === 401) {

            mensajeParaUsuario = "La contraseña o el correo son incorrectos. Por favor, verifica tus datos.";

        } else if (statusCode === 403) {

            mensajeParaUsuario = "Tu cuenta está desactivada o no tienes permisos para acceder. Contacta al administrador.";

        } else if (statusCode === 404) {

            mensajeParaUsuario = "El usuario ingresado no existe.";

        } else if (statusCode >= 500) {

            mensajeParaUsuario = "Tenemos problemas con nuestro servidor. Inténtalo más tarde.";

        } else {

            mensajeParaUsuario = "No se pudo conectar con el servidor. Revisa tu conexión a internet.";

        }



        setErrorMessage(mensajeParaUsuario);

        setShowErrorModal(true);

        AuthService.logout(); // Limpiamos por seguridad

    } finally {

        setLoading(false);

    }

};



  return (

    <div style={Styles.loginContainer}>

      <form onSubmit={handleLogin} style={Styles.loginForm}>

        <h3 style={Styles.loginTitle}>Iniciar Sesión</h3>



        <input

          placeholder="Nombre de Usuario"

          value={email}

          onChange={(e) => setEmail(e.target.value.trim())}

          style={Styles.loginInput}

          required

        />

        <input

          type="password"

          placeholder="Contraseña"

          value={password}

          onChange={(e) => setPassword(e.target.value)}

          style={Styles.loginInput}

          required // Campo requerido

        />



        <button type="submit" style={Styles.loginButton} disabled={loading}>

          {loading ? "Cargando..." : "Ingresar"}

        </button>





        <p style={Styles.loginSignupText}>

          ¿No tienes una cuenta?{" "}

          <Link to="/signup" style={Styles.loginSignupLink}>

            Regístrate aquí

          </Link>

        </p>

        <p style={Styles.loginSignupTextVersion}>

        Miclinica 360 v.1.2 20261128{" "}

        </p>

      </form>



      {}

      {showErrorModal && (

        <MessageModal

          message={errorMessage}

          onClose={() => setShowErrorModal(false)}

          type="error"

        />

      )}

    </div>

  );

};

export default Login; 

*/

