import React from 'react';

import {
  Activity,
  Stethoscope,
  FileText,
  TestTube,
  Pill,
  CheckCircle2,
  Check,
  AlertCircle,
} from 'lucide-react';

const ICONOS_POR_SECCION = {
  triaje: Activity,
  diseaseAndExam: Stethoscope,
  diagnosis: FileText,
  exams: TestTube,
  medication: Pill,
  discharge: CheckCircle2,
};

function EstadoIndicador({ estado }) {
  if (estado === 'completo') {
    return <Check size={14} color="#16a34a" strokeWidth={2.5} style={{ flexShrink: 0, marginTop: '2px' }} />;
  }
  if (estado === 'critico') {
    return <AlertCircle size={14} color="#dc2626" strokeWidth={2.2} style={{ flexShrink: 0, marginTop: '2px' }} />;
  }
  if (estado === 'pendiente') {
    return <AlertCircle size={14} color="#d97706" strokeWidth={2.2} style={{ flexShrink: 0, marginTop: '2px' }} />;
  }
  return <Check size={14} color="#94a3b8" strokeWidth={2} style={{ flexShrink: 0, marginTop: '2px' }} />;
}

//export const VistaMovilTabNavigationV1 = ({
export const TabNavigation = ({
  secciones = [],
  activeTab,
  onSelectTab,
  setActiveTab,
  isDisabled = false,
  version = 'v1',
  variant = 'default',
}) => {
  
  const handleSelect = onSelectTab || setActiveTab;
  const handleToggle = (id) => {
    if (isDisabled || typeof handleSelect !== 'function') return;
    handleSelect(activeTab === id ? null : id);
  };

  return (
    <section
      aria-label="Resumen de Secciones Clínicas"
      className="hce-mobile-resumen-lista"
      data-version={version}
      data-variant={variant}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        opacity: isDisabled ? 0.55 : 1,
        pointerEvents: isDisabled ? 'none' : 'auto',
      }}
    >
      {secciones.map((sec) => {
        const IconComponent = ICONOS_POR_SECCION[sec.id] || FileText;
        const isOpen = activeTab === sec.id;
        const labelBoton = isOpen ? 'Cerrar' : sec.tieneDatos ? 'Modificar' : 'Regístralo';
        const colorTexto =
          sec.estado === 'critico'
            ? '#dc2626'
            : sec.estado === 'pendiente'
            ? '#b45309'
            : sec.tieneDatos
            ? '#334155'
            : '#64748b';

        return (
          <div
            key={sec.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              padding: '12px',
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              border: isOpen ? '1.5px solid #0284c7' : '1px solid #e2e8f0',
              boxShadow: isOpen
                ? '0 2px 8px rgba(2, 132, 199, 0.12)'
                : '0 1px 3px rgba(15, 23, 42, 0.04)',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: isOpen ? '#e0f2fe' : '#f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <IconComponent size={18} strokeWidth={2} color={isOpen ? '#0284c7' : '#0369a1'} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', flex: 1, minWidth: 0 }}>
              <span style={{ fontSize: '13.5px', fontWeight: '700', color: '#0f172a', lineHeight: '1.25' }}>
                {sec.titulo}
              </span>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '5px', fontSize: '12px', lineHeight: '1.3', color: colorTexto, minWidth: 0 }}>
                <EstadoIndicador estado={sec.estado} />
                <span
                  style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    wordBreak: 'break-word',
                  }}
                  title={sec.resumenTexto}
                >
                  {sec.resumenTexto}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={isDisabled}
              onClick={() => handleToggle(sec.id)}
              aria-expanded={isOpen}
              style={{
                flexShrink: 0,
                minHeight: '36px',
                padding: '6px 12px',
                borderRadius: '999px',
                border: isOpen ? '1px solid #0284c7' : 'none',
                backgroundColor: isOpen ? '#0284c7' : '#e0f2fe',
                color: isOpen ? '#ffffff' : '#0284c7',
                fontSize: '12px',
                fontWeight: '700',
                lineHeight: 1,
                cursor: isDisabled ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {labelBoton}
            </button>
          </div>
        );
      })}
    </section>
  );
};

//export default VistaMovilTabNavigationV1;
export default TabNavigation;