import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../src/shared/context/AuthContext";
//import { BaseHeader } from "./shared/components/layout/BaseHeader";
import { MedicoRouter } from "./apps/medicos-app/routes/MedicoRouter";
import Login from "../src/shared/components/Login";
import Signup from "./shared/components/Signup";
import PacientePage from "./apps/paciente-app/pages/PacientePage";

function App() {
  const { user, loading, logout } = useAuth();
  const Authority = user?.rol;
  const navigate = useNavigate();

  if (loading) return <div className="loading-screen">Cargando MiClinica...</div>;

  const logOut = () => {
    logout();
    navigate("/login");
  };

  const getHomeRedirect = () => {
    if (!user) return <Navigate to="/login" replace />;
    return Authority === "Medicos"
      ? <Navigate to="/med/agenda" replace />
      : <Navigate to="/paciente/citas" replace />;
  };

  return (
    <div
      className="App"
      style={{
        backgroundColor: "#f8f9fa",
        minHeight: "100dvh",
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        overflowX: "clip",
        boxSizing: "border-box",
      }}
    >
      <Routes>
        {/* 1. RUTAS PÚBLICAS: Header fijo arriba + vista desplazable en el cuerpo */}
        <Route
          path="/login"
          element={
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                minHeight: 0,
                minWidth: 0,
                width: "100%",
                maxWidth: "100%",
                overflowY: "auto",
                overflowX: "clip",
                boxSizing: "border-box",
              }}
            >
              <Login />
            </div>
          }
        />

        <Route
          path="/signup"
          element={
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                minHeight: 0,
                minWidth: 0,
                width: "100%",
                maxWidth: "100%",
                overflowY: "auto",
                overflowX: "clip",
                boxSizing: "border-box",
              }}
            >
              <Signup />
            </div>
          }
        />

        {/* 2. REDIRECCIÓN INICIAL: Raíz / */}
        <Route path="/" element={getHomeRedirect()} />

        {/* 3. MUNDO MÉDICO */}
        <Route
          path="/med/*"
          element={
            user?.rol === "Medicos"
              ? <MedicoRouter onLogout={logOut} />
              : <Navigate to="/login" replace />
          }
        />

        {/* 4. MUNDO PACIENTE */}
        <Route
          path="/paciente/*"
          element={
            user?.rol === "Usuarios"
              ? <PacientePage onLogout={logOut} />
              : <Navigate to="/login" replace />
          }
        />

        {/* 5. COMODÍN: Cualquier otra ruta vuelve al inicio */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;


/*
import { Routes, Route, Navigate,  useNavigate} from "react-router-dom";
import {useAuth} from "../src/shared//context/AuthContext"
import { BaseHeader } from "./shared/components/layout/BaseHeader";
import { MedicoRouter } from "./apps/medicos-app/routes/MedicoRouter";
import Login from "../src/shared/components/Login";
import Signup from "./shared/components/Signup";
//import AuthService from "./master-data/services/auth.service";
import PacientePage from "./apps/paciente-app/pages/PacientePage";

function App() {
  const { user, loading, logout } = useAuth();  
  const Authority = user?.rol; 
  const navigate = useNavigate();

  if (loading) return <div className="loading-screen">Cargando MiClinica...</div>;
  
  const logOut = () => {
//        AuthService.logout(); // Limpia sessionStorage
        logout();
        navigate("/login");
  };

  const getHomeRedirect = () => {
      if (!user) return <Navigate to="/login" replace />;
      return Authority === 'Medicos' 
        ? <Navigate to="/med/agenda" replace /> 
        : <Navigate to="/paciente/citas" replace />;
    };

  return (
    <div className="App" style={{ minHeight: '100vh', backgroundColor: "#f8f9fa" }}>
      <Routes>
        {// 1. RUTAS PÚBLICAS: Usamos el BaseHeader básico (sin datos de usuario) /}
        <Route path="/login" element={
          <>
            <BaseHeader /> 
            <Login />
          </>
        } />
        
        <Route path="/signup" element={
          <>
            <BaseHeader />
            <Signup />
          </>
        } />
        {//* 2. REDIRECCIÓN INICIAL: Raíz / /}
        <Route path="/" element={getHomeRedirect()} />

        {// 3. MUNDO MÉDICO: El MedicoRouter ya incluye el Layout con el BaseHeader completo /}
        <Route path="/med/*" element={
          user?.rol === 'Medicos' ? <MedicoRouter onLogout={logOut}/> : <Navigate to="/login" replace />
        } />

         {//* 4. MUNDO PACIENTE /}
        <Route path="/paciente/*" element={
          user?.rol === 'Usuarios' ? <PacientePage onLogout={logOut}/> : <Navigate to="/login" replace />
        } />

        {//* 5. COMODÍN: Cualquier otra ruta vuelve al inicio /}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
*/ 


//        {/* 2. REDIRECCIÓN INICIAL: El "Semáforo" de roles */}
//        <Route path="/" element={
//          !user ? <Navigate to="/login" replace /> : 
//          (Authority === 'Medicos' ? <Navigate to="/med/agenda" replace /> : <Navigate to="/paciente/citas" replace />)
//        } />

