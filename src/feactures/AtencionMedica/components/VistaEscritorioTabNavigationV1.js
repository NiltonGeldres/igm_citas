import React from 'react';
import {
  Activity,
  Stethoscope,
  FileText,
  TestTube,
  Pill,
  CheckCircle2,
} from 'lucide-react';

const FUENTE_ESCRITORIO =
  "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

const ICONOS_POR_SECCION = {
  triaje: Activity,
  diseaseAndExam: Stethoscope,
  diagnosis: FileText,
  exams: TestTube,
  medication: Pill,
  discharge: CheckCircle2,
};

export const VistaEscritorioTabNavigationV1 = ({
  secciones = [],
  activeTab = null,
  onSelectTab,
  setActiveTab,
  isDisabled = false,
  version = 'v1',
  variant = 'compact',
}) => {
  const handleSelect = onSelectTab || setActiveTab;

  const handleToggleSeccion = (tabId) => {
    if (isDisabled || typeof handleSelect !== 'function') return;
    handleSelect(activeTab === tabId ? null : tabId);
  };

  return (
    <section
      aria-label="Secciones Clínicas Escritorio"
      className="hce-desktop-resumen-grid"
      data-version={version}
      data-variant={variant}
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        gridTemplateRows: 'repeat(2, minmax(0, 1fr))',
        gap: '12px',
        alignItems: 'stretch',
        width: '100%',
        flex: 1,
        height: '100%',
        minHeight: 0,
        minWidth: 0,
        boxSizing: 'border-box',
        fontFamily: FUENTE_ESCRITORIO,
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
            ? '#334155'
            : '#64748b';

        const lineas =
          Array.isArray(sec.lineas) && sec.lineas.length > 0
            ? sec.lineas
            : [{ texto: sec.resumenTexto || '' }];

        const mostrarVinetas =
          sec.tieneDatos &&
          lineas.length > 0 &&
          !lineas[0]?.texto?.startsWith('Sin ');

        return (
          <div
            key={sec.id}
            style={{
              height: '260px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              padding: '12px 14px',
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: isOpen ? '1.5px solid #0066EE' : '1px solid #E2E8F0',
              boxShadow: isOpen
                ? '0 4px 12px rgba(0, 102, 238, 0.12)'
                : '0 1px 3px rgba(15, 23, 42, 0.04)',
              minWidth: 0,
              boxSizing: 'border-box',
              fontFamily: FUENTE_ESCRITORIO,
            }}
          >
            {/* Cabecera del panel: Título a la izquierda + Botón Modificar a la derecha */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                paddingBottom: '6px',
                borderBottom: '1px solid #F1F5F9',
                minWidth: 0,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  minWidth: 0,
                  flex: 1,
                }}
              >
                <IconComponent
                  size={15}
                  strokeWidth={2.2}
                  color="#0066EE"
                  style={{ flexShrink: 0 }}
                />
                <span
                  style={{
                    fontFamily: FUENTE_ESCRITORIO,
                    fontSize: '14.5px',
                    fontWeight: '600',
                    color: '#0F172A',
                    lineHeight: '1.3',
                    letterSpacing: '-0.005em',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {sec.titulo}
                </span>
              </div>

              <button
                type="button"
                disabled={isDisabled}
                onClick={() => handleToggleSeccion(sec.id)}
                aria-expanded={isOpen}
                style={{
                  flexShrink: 0,
                  padding: '4px 10px',
                  borderRadius: '8px',
                  border: isOpen ? '1px solid #0066EE' : '1px solid #BFDBFE',
                  backgroundColor: isOpen ? '#0066EE' : '#DBEAFE',
                  color: isOpen ? '#FFFFFF' : '#0066EE',
                  fontFamily: FUENTE_ESCRITORIO,
                  fontSize: '11.5px',
                  fontWeight: '600',
                  lineHeight: 1.2,
                  cursor: isDisabled ? 'not-allowed' : 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {labelBoton}
              </button>
            </div>

            {/* Cuerpo: Resumen compacto de la sección */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                fontFamily: FUENTE_ESCRITORIO,
                fontSize: '13.5px',
                fontWeight: '400',
                lineHeight: '1.38',
                color: colorTextoEstado,
                minWidth: 0,
                overflowY: 'auto',
                flex: 1,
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
                      paddingBottom: !esUltimo && mostrarVinetas ? '6px' : '0px',
                      borderBottom:
                        !esUltimo && mostrarVinetas
                          ? '1px dashed #F1F5F9'
                          : 'none',
                      overflowWrap: 'anywhere',
                      wordBreak: 'break-word',
                    }}
                  >
                    {mostrarVinetas && (
                      <span
                        aria-hidden="true"
                        style={{
                          width: '5px',
                          height: '5px',
                          borderRadius: '50%',
                          backgroundColor: '#0066EE',
                          marginTop: '6px',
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
                              style={{ fontWeight: '600', color: '#0F172A' }}
                            >
                              {item.etiqueta}
                              {item.valor ? ': ' : ''}
                            </strong>
                          )}
                          {item.valor && (
                            <span style={{ color: '#334155' }}>
                              {item.valor}
                            </span>
                          )}
                        </>
                      )}

                      {Array.isArray(item.chips) && item.chips.length > 0 && (
                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '4px',
                            marginTop: '5px',
                          }}
                        >
                          {item.chips.map((chip, cIdx) => {
                            const esDx = chip.startsWith('Dx:');
                            const esCod = chip.startsWith('Cod:');
                            return (
                              <span
                                key={cIdx}
                                style={{
                                  fontSize: '11px',
                                  fontWeight: esDx || esCod ? '600' : '500',
                                  lineHeight: '1.25',
                                  padding: '2px 7px',
                                  borderRadius: '6px',
                                  backgroundColor: esDx
                                    ? '#f5fcf9'
                                    : esCod
                                    ? '#EFF6FF'
                                    : '#F8FAFC',
                                  color: esDx
                                    ? '#8ab99b'
                                    : esCod
                                    ? '#1D4ED8'
                                    : '#334155',
                                  border: esDx
                                    ? '1px solid #BBF7D0'
                                    : esCod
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
        );
      })}
    </section>
  );
};

export default VistaEscritorioTabNavigationV1;