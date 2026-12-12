import { useState } from "react";
import {
  CalendarDays,
  CreditCard,
  Stethoscope,
  MoreVertical,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { NavigationDrawer } from "../../../shared/components/layout/NavigationDrawer";

export const MedicoFooter = ({ entidad, user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const menuItems = [
    {
      id: "prog",
      label: "Programación",
      icon: CalendarDays,
      path: "/med/scheduling",
    },
    {
      id: "fact",
      label: "Facturación",
      icon: CreditCard,
      path: "/med/billing",
    },
    {
      id: "atencion-medica",
      label: "Atención",
      icon: Stethoscope,
      path: "/med/atencion-medica",
    },
  ];

  const handleLogoutInDrawer = () => {
    setIsDrawerOpen(false);
    if (onLogout) onLogout();
  };

  return (
    <>
      <nav
        className="medico-footer"
        aria-label="Navegación principal del médico"
        style={{
          width: "100%",
          maxWidth: "100%",
          minWidth: 0,
          boxSizing: "border-box",
          flexShrink: 0,
          paddingTop: "15px",
          paddingBottom: "calc(6px + env(safe-area-inset-bottom, 0px))",
          height: "auto",
        }}
      >
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.path)}
              aria-current={isActive ? "page" : undefined}
              className={`footer-item ${isActive ? "active" : ""}`}
              style={{
                flex: "1 1 0",
                minWidth: 0,
                background: "transparent",
                border: "none",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "2px",
                cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              <IconComponent
                size={28}
                color={isActive ? "#0078f5" : "#6c757d"}
              />
              <span
                style={{
                  color: isActive ? "#0078f5" : "#6c757d",
                  fontWeight: isActive ? 600 : 400,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: "100%",
                }}
              >
                {item.label}
              </span>
            </button>
          );
        })}

        {/* BOTÓN 3 PUNTOS PARA ABRIR EL PANEL LATERAL */}
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          aria-label="Abrir menú de opciones"
          aria-expanded={isDrawerOpen}
          className={`footer-item ${isDrawerOpen ? "active" : ""}`}
          style={{
            flex: "1 1 0",
            minWidth: 0,
            background: "transparent",
            border: "none",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "2px",
            cursor: "pointer",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          <MoreVertical
            size={22}
            color={isDrawerOpen ? "#0078f5" : "#6c757d"}
          />
          <span
            style={{
              color: isDrawerOpen ? "#0078f5" : "#6c757d",
              fontWeight: isDrawerOpen ? 600 : 400,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: "100%",
            }}
          >
            Más
          </span>
        </button>
      </nav>

      {/* PANEL DESPLEGABLE LATERAL */}
      <NavigationDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        user={user}
        onLogout={handleLogoutInDrawer}
      />
    </>
  );
};