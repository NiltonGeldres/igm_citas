import React from 'react';
import {
  Activity,
  Stethoscope,
  FileText,
  TestTube,
  Pill,
  CheckCircle2,
//  Check,
//  AlertCircle,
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

/*
function EstadoIcono({ estado }) {
  if (estado === 'completo') {
    return (
      <Check
        size={13}
        color="#16a34a"
        strokeWidth={2.5}
        style={{ flexShrink: 0, marginTop: '2px' }}
      />
    );
  }
  
  if (estado === 'critico') {
    return (
      <AlertCircle
        size={13}
        color="#dc2626"
        strokeWidth={2.2}
        style={{ flexShrink: 0, marginTop: '2px' }}
      />
    );
  }
  if (estado === 'pendiente') {
    return (
      <AlertCircle
        size={13}
        color="#d97706"
        strokeWidth={2.2}
        style={{ flexShrink: 0, marginTop: '2px' }}
      />
    );
  }
  return (
    <Check
      size={13}
      color="#94a3b8"
      strokeWidth={2}
      style={{ flexShrink: 0, marginTop: '2px' }}
    />
  );
}
*/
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
        gap: '4px',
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
          ? 'Cerrar'+9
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
            : '#6b7280';            
//            ? '#4b5563'
//            : '#6b7280';

        const lineas =
          Array.isArray(sec.lineas) && sec.lineas.length > 0
            ? sec.lineas
            : [{ texto: sec.resumenTexto || '' }];

        return (
          <div
            key={sec.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              padding: '12px 14px',
              backgroundColor: '#ffffff',
              borderRadius: '0px',
              border: isOpen ? '1.5px solid #0066EE' : '1px solid #E2E8F0',              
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
                gap: '10px',
                minWidth: 0,
              }}
            >
         <div style={{
               
               width: '22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  paddingTop: '1px',
                }}
              ></div>              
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
                  //backgroundColor: isOpen ? '#0066EE' : '#E6F0FF',
                  //color: isOpen ? '#FFFFFF' : '#0066EE',                  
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
              <div style={{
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
                  color={isOpen ?  "#0078f5" : "#0078f5"}
//                  color={isOpen ? '#ffffff' : '#0284c7'}
  //                color: isOpen ? '#ffffff' : '#0284c7',                  
                />
              </div>
              <div
                  style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '6px',
                      fontFamily: FUENTE_MOVIL,
                      fontSize: '15px',
                  //    fontSize: '14.5px',
                      fontWeight: '400',
                      lineHeight: '1.38',
                  //    lineHeight: '1.35',
                      color: colorTextoEstado,
                      flex: 1,
                      minWidth: 0,
                    }}              
              >
              {/*}  <EstadoIcono estado={sec.estado} />*/}

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                    flex: 1,
                    minWidth: 0,
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                    overflowWrap: 'anywhere',
                    fontFamily: FUENTE_MOVIL,
                  }}
                >
                  {lineas.map((item, idx) => (
                    <div key={idx}>
                      {item.texto ? (
                        <span>{item.texto}</span>
                      ) : (
                        <>
                          {item.etiqueta && (
                            <strong
                              style={{ fontWeight: '500', color: '#374151' }}
                            >
                              {item.etiqueta}
                              {item.valor ? ': ' : ''}
                            </strong>
                          )}
                          {item.valor && <span>{item.valor}</span>}
                        </>
                      )}
                    </div>
                  ))}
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