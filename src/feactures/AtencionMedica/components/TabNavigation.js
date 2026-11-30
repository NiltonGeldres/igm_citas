import React from 'react';
import {
  Activity,
  Stethoscope,
  FileText,
  TestTube,
  Pill,
  CheckCircle2,
  FileSignature
} from 'lucide-react';

const TABS = [
  { id: 'triaje', label: 'Signos', fullLabel: 'Signos Vitales', icon: Activity },
  { id: 'diseaseAndExam', label: 'Anam.', fullLabel: 'Anamnesis y Examen Físico', icon: Stethoscope },
  { id: 'diagnosis', label: 'Diag', fullLabel: 'Diagnósticos', icon: FileText },
  { id: 'exams', label: 'Orden', fullLabel: 'Órdenes Médicas', icon: TestTube },
  { id: 'medication', label: 'Receta', fullLabel: 'Receta Médica', icon: Pill },
  { id: 'discharge', label: 'Alta', fullLabel: 'Alta y Destino', icon: CheckCircle2 },
  { id: 'signature', label: 'Fin', fullLabel: 'Firma y Cierre', icon: FileSignature },
];

export const TabNavigation = ({
  activeTab,
  onSelectTab,
  setActiveTab,
  isDisabled = false,
}) => {
  const handleSelect = onSelectTab || setActiveTab;

  return (
    <nav
      aria-label="Navegación de Historia Clínica"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
        padding: '4px 2px 0',
        backgroundColor: '#f8fafc',
        borderTop: '1px solid #e2e8f0',
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {TABS.map((tab) => {
        const IconComponent = tab.icon;
        const isActive = activeTab === tab.id;
        const colorActual = isActive ? '#0284c7' : '#475569';

        return (
          <button
            key={tab.id}
            type="button"
            disabled={isDisabled}
            title={tab.fullLabel}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => handleSelect?.(tab.id)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              minHeight: '52px',
              padding: '6px 2px',
              border: 'none',
              borderBottom: isActive ? '2px solid #0284c7' : '2px solid transparent',
              backgroundColor: isActive ? '#f1f5f9' : 'transparent',
              borderRadius: '6px 6px 0 0',
              color: colorActual,
              cursor: isDisabled ? 'not-allowed' : 'pointer',
              opacity: isDisabled ? 0.4 : 1,
              transition: 'background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease',
              outline: 'none',
              width: '100%',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            <IconComponent
              size={18}
              strokeWidth={1.85}
              style={{
                color: colorActual,
                flexShrink: 0,
              }}
            />

            <span
              style={{
                fontSize: '11.5px',
                fontWeight: isActive ? '700' : '600',
                lineHeight: '1.15',
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                maxWidth: '100%',
                color: colorActual,
                letterSpacing: '0',
              }}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

export default TabNavigation;