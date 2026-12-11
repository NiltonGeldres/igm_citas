import React from 'react';
import {
  Activity,
  Stethoscope,
  FileText,
  TestTube,
  Pill,
  CheckCircle2,
} from 'lucide-react';

const FUENTE_MOVIL =
  "'Inter', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

const ICONOS_POR_SECCION = {
  triaje: Activity,
  diseaseAndExam: Stethoscope,
  diagnosis: FileText,
  exams: TestTube,
  medication: Pill,
  discharge: CheckCircle2,
};

export const VistaMovilTabNavigationV1 = ({
  secciones = [],
  activeTab = null,
  onSelectTab,
  setActiveTab,
  isDisabled = false,
  version = 'v1',
  variant = 'default',
}) => {
  const handleSelect = onSelectTab || setActiveTab;

  const handleToggleSeccion = (tabId) => {
    if (isDisabled || typeof handleSelect !== 'function') return;
    handleSelect(activeTab === tabId ? null : tabId);
  };

  return (
    <section
      aria-label="Secciones Clínicas Móvil"
      className="hce-mobile-resumen-lista"
      data-version={version}
      data-variant={variant}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '7px',
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        fontFamily: FUENTE_MOVIL,
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
        opacity: isDisabled ? 0.55 : 1,
        pointerEvents: isDisabled ? 'none' : 'auto',
      }}
    >
      {secciones.map((sec) => {
        const IconComponent = ICONOS_POR_SECCION[sec.id] || FileText;
        const isOpen = activeTab === sec.id;
        const labelBoton = isOpen
          ? 'Cerrar'
          : sec.tieneDatos
          ? 'Modificar'
          : 'Regístralo';

        const colorTextoEstado =
          sec.estado === 'critico'
            ? '#dc2626'
            : sec.estado === 'pendiente'
            ? '#b45309'
            : sec.tieneDatos
            ? '#11182798'
            : '#6d6b80';

        const lineas =
          Array.isArray(sec.lineas) && sec.lineas.length > 0
            ? sec.lineas
            : [{ texto: sec.resumenTexto || '' }];

        const mostrarVinetas =
          sec.tieneDatos &&
          lineas.length > 0 &&
          !lineas[0]?.texto?.startsWith('Sin ') &&
          !lineas[0]?.texto?.startsWith('No se ha registrado');

        return (
          <div
            key={sec.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '5px',
              padding: '16px 14px 12px 14px',
              backgroundColor: '#FFFFFF',
              borderRadius: '0px',
              border: isOpen
                ? '1.5px solid #0066EE'
                : '1px solid rgba(15, 23, 42, 0.04)',
              boxShadow: isOpen
                ? '0 2px 8px rgba(2, 132, 199, 0.12)'
                : '0 1px 3px rgba(15, 23, 42, 0.04)',
              minWidth: 0,
              boxSizing: 'border-box',
              fontFamily: FUENTE_MOVIL,
            }}
          >
            {/* Fila superior: Título a la izquierda + Botón a la derecha */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '5px',
                minWidth: 0,
              }}
            >
              <div
                style={{
                  width: '22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  paddingTop: '1px',
                }}
              />

              <span
                style={{
                  fontFamily: FUENTE_MOVIL,
                  fontSize: '16px',
                  fontWeight: '500',
                  color: '#111827',
                  lineHeight: '1.3',
                  letterSpacing: '-0.005em',
                  flex: 1,
                  minWidth: 0,
                }}
              >
                {sec.titulo}
              </span>

              <button
                type="button"
                disabled={isDisabled}
                onClick={() => handleToggleSeccion(sec.id)}
                aria-expanded={isOpen}
                style={{
                  flexShrink: 0,
                  minHeight: '32px',
                  padding: '6px 14px',
                  borderRadius: '10px',
                  border: isOpen ? '1px solid #0284c7' : 'none',
                  backgroundColor: isOpen ? '#0284c7' : '#e0f2fe',
                  color: isOpen ? '#ffffff' : '#0078f5',
                  fontFamily: FUENTE_MOVIL,
                  fontSize: '13px',
                  fontWeight: '600',
                  lineHeight: 1.15,
                  cursor: isDisabled ? 'not-allowed' : 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {labelBoton}
              </button>
            </div>

            {/* Fila inferior: Ícono estrecho a la izquierda + Resumen completo a la derecha */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                minWidth: 0,
              }}
            >
              <div
                style={{
                  width: '22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  paddingTop: '1px',
                }}
              >
                <IconComponent
                  size={20}
                  strokeWidth={2.9}
                  color="#0078f5"
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '6px',
                  fontFamily: FUENTE_MOVIL,
                  fontSize: '15.2px',
                  fontWeight: '400',
                  lineHeight: '1.28',
                  color: colorTextoEstado,
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    flex: 1,
                    minWidth: 0,
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                    overflowWrap: 'anywhere',
                    fontFamily: FUENTE_MOVIL,
                  }}
                >
                  {lineas.map((item, idx) => {
                    const esUltimo = idx === lineas.length - 1;

                    return (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '7px',
                          paddingBottom:
                            !esUltimo && mostrarVinetas ? '6px' : '0px',
                          borderBottom:
                            !esUltimo && mostrarVinetas
                              ? '1px dashed #F1F5F9'
                              : 'none',
                        }}
                      >
                        {mostrarVinetas && (
                          <span
                            aria-hidden="true"
                            style={{
                              width: '5px',
                              height: '5px',
                              borderRadius: '50%',
                              backgroundColor: '#0078f5',
                              marginTop: '7px',
                              flexShrink: 0,
                            }}
                          />
                        )}

                        <div style={{ flex: 1, minWidth: 0 }}>
                          {item.texto ? (
                            <span>{item.texto}</span>
                          ) : (
                            <>
                              {item.etiqueta && (
                                <strong
                                  style={{
                                    fontWeight: '500',
                                    color: '#374151',
                                  }}
                                >
                                  {item.etiqueta}
                                  {item.valor && item.valor.trim() ? ': ' : ''}
                                </strong>
                              )}
                              {item.valor && item.valor.trim() && (
                                <span>{item.valor.trim()}</span>
                              )}
                            </>
                          )}

                          {Array.isArray(item.chips) &&
                            item.chips.length > 0 && (
                              <div
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: '4px',
                                  marginTop: '4px',
                                }}
                              >
                                {item.chips.map((chip, cIdx) => {
                                  const esDx = chip.startsWith('Dx:');
                                  const esTipo = chip.startsWith('Tipo:');
                                  return (
                                    <span
                                      key={cIdx}
                                      style={{
                                        fontSize: '13.5px',
                                        fontWeight:
                                          esDx || esTipo ? '600' : '500',
                                        lineHeight: '1.2',
                                        padding: '2px 7px',
                                        borderRadius: '6px',
                                        backgroundColor: esDx
                                          ? '#ECFDF5'
                                          : esTipo
                                          ? '#EFF6FF'
                                          : '#F1F5F9',
                                        color: esDx
                                          ? '#15803D'
                                          : esTipo
                                          ? '#1D4ED8'
                                          : '#334155',
                                        border: esDx
                                          ? '1px solid #BBF7D0'
                                          : esTipo
                                          ? '1px solid #BFDBFE'
                                          : '1px solid #E2E8F0',
                                      }}
                                    >
                                      {chip}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default VistaMovilTabNavigationV1;