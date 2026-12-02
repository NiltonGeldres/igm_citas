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

const SECCIONES_CONFIG = [
  {
    id: 'triaje',
    titulo: 'Triaje / Signos Vitales',
    icon: Activity,
    obligatoria: true,
    obtenerResumen: (data = {}) => {
      const lista = data.PanelTriaje || [];
      if (!lista.length) {
        return {
          tieneDatos: false,
          texto: 'Sin registros en triaje',
          estado: 'pendiente',
        };
      }
      const texto = lista
        .map(
          (s) =>
            `${s.nombre || 'Parámetro'}: ${s.valor ?? '-'}${
              s.unidad ? ` ${s.unidad}` : ''
            }`
        )
        .join(' | ');
      return { tieneDatos: true, texto, estado: 'completo' };
    },
  },
  {
    id: 'diseaseAndExam',
    titulo: 'Anamnesis y Examen Físico',
    icon: Stethoscope,
    obligatoria: false,
    obtenerResumen: (data = {}) => {
      const sintomas = (data.PanelSintomas || [])
        .map((s) => s.nombreSintoma || s.descripcion)
        .filter(Boolean);
      const antecedentes = (data.PanelAntecedentes || [])
        .map((a) => a.nombreAntecedente || a.descripcion)
        .filter(Boolean);
      const examenFisico = (data.PanelExamenFisico || [])
        .map((ef) => ef.nombreExamenFisico || ef.descripcion)
        .filter(Boolean);

      const partes = [];
      if (sintomas.length) partes.push(`Síntomas: ${sintomas.join(', ')}`);
      if (antecedentes.length)
        partes.push(`Antecedentes: ${antecedentes.join(', ')}`);
      if (examenFisico.length)
        partes.push(`Ex. Físico: ${examenFisico.join(', ')}`);

      if (!partes.length) {
        return {
          tieneDatos: false,
          texto: 'Sin anamnesis ni examen físico registrados',
          estado: 'vacio',
        };
      }
      return {
        tieneDatos: true,
        texto: partes.join(' · '),
        estado: 'completo',
      };
    },
  },
  {
    id: 'diagnosis',
    titulo: 'Diagnósticos (CIE-10)',
    icon: FileText,
    obligatoria: true,
    obtenerResumen: (data = {}) => {
      const lista = data.PanelDiagnostico || [];
      if (!lista.length) {
        return {
          tieneDatos: false,
          texto: 'No se ha registrado ningún diagnóstico',
          estado: 'critico',
        };
      }
      const texto = lista
        .map((d) => `(${d.codigoCIE || 'CIE'}) ${d.diagnostico || ''}`.trim())
        .join(' | ');
      return { tieneDatos: true, texto, estado: 'completo' };
    },
  },
  {
    id: 'exams',
    titulo: 'Órdenes / Exámenes Auxiliares',
    icon: TestTube,
    obligatoria: false,
    obtenerResumen: (data = {}) => {
      const lista = data.PanelPlanTrabajo || [];
      if (!lista.length) {
        return {
          tieneDatos: false,
          texto: 'Sin órdenes médicas',
          estado: 'vacio',
        };
      }
      const texto = lista
        .map((ex) =>
          `${ex.codigoProcedimiento ? `(${ex.codigoProcedimiento}) ` : ''}${
            ex.examen || ex.label || ''
          }`.trim()
        )
        .join(' | ');
      return { tieneDatos: true, texto, estado: 'completo' };
    },
  },
  {
    id: 'medication',
    titulo: 'Tratamiento / Prescripción',
    icon: Pill,
    obligatoria: false,
    obtenerResumen: (data = {}) => {
      const lista = data.PanelMedicacion || [];
      if (!lista.length) {
        return {
          tieneDatos: false,
          texto: 'Sin medicamentos prescritos',
          estado: 'vacio',
        };
      }
      const texto = lista
        .map((m) => {
          const nombre = m.descripcion || m.medicamento || m.nombre || '';
          const detalles = [
            m.dosis ? `Dosis: ${m.dosis}` : '',
            m.via ? `(${m.via})` : '',
            m.frecuencia ? `cada ${m.frecuencia}` : '',
            m.periodo ? `por ${m.periodo}` : '',
          ]
            .filter(Boolean)
            .join(' ');
          return detalles ? `${nombre} - ${detalles}` : nombre;
        })
        .join(' | ');
      return { tieneDatos: true, texto, estado: 'completo' };
    },
  },
  {
    id: 'discharge',
    titulo: 'Alta y Destino',
    icon: CheckCircle2,
    obligatoria: false,
    obtenerResumen: (data = {}) => {
      const lista = data.PanelAlta || [];
      if (!lista.length) {
        return {
          tieneDatos: false,
          texto: 'Sin alta ni destino registrados',
          estado: 'vacio',
        };
      }
      const texto = lista
        .map(
          (alta) =>
            alta.descripcionAlta || alta.nombreAlta || alta.descripcion || ''
        )
        .filter(Boolean)
        .join(' | ');
      return { tieneDatos: true, texto, estado: 'completo' };
    },
  },
];

function renderEstadoIcono(estado) {
  if (estado === 'completo') {
    return (
      <Check
        size={14}
        color="#16a34a"
        strokeWidth={2.5}
        style={{ flexShrink: 0, marginTop: '2px' }}
      />
    );
  }
  if (estado === 'critico') {
    return (
      <AlertCircle
        size={14}
        color="#dc2626"
        strokeWidth={2.2}
        style={{ flexShrink: 0, marginTop: '2px' }}
      />
    );
  }
  if (estado === 'pendiente') {
    return (
      <AlertCircle
        size={14}
        color="#d97706"
        strokeWidth={2.2}
        style={{ flexShrink: 0, marginTop: '2px' }}
      />
    );
  }
  return (
    <Check
      size={14}
      color="#94a3b8"
      strokeWidth={2}
      style={{ flexShrink: 0, marginTop: '2px' }}
    />
  );
}

export const VistaMovilTabNavigationV1 = ({
  activeTab,
  onSelectTab,
  setActiveTab,
  sectionsData = {},
  isDisabled = false,
  version = 'v1',
  variant = 'default',
}) => {
  const handleSelect = onSelectTab || setActiveTab;

  const handleToggleSeccion = (tabId) => {
    if (isDisabled || typeof handleSelect !== 'function') return;
    // Si ya está abierta la misma sección, se cierra (pasa null); si no, se abre
    handleSelect(activeTab === tabId ? null : tabId);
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
      {SECCIONES_CONFIG.map((sec) => {
        const IconComponent = sec.icon;
        const isOpen = activeTab === sec.id;
        const { tieneDatos, texto, estado } = sec.obtenerResumen(sectionsData);
        const textoBoton = isOpen
          ? 'Cerrar'
          : tieneDatos
          ? 'Modificar'
          : 'Regístralo';

        const colorTextoEstado =
          estado === 'critico'
            ? '#dc2626'
            : estado === 'pendiente'
            ? '#b45309'
            : tieneDatos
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
              border: isOpen
                ? '1.5px solid #0284c7'
                : '1px solid #e2e8f0',
              boxShadow: isOpen
                ? '0 2px 8px rgba(2, 132, 199, 0.12)'
                : '0 1px 3px rgba(15, 23, 42, 0.04)',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            {/* Ícono principal de la sección */}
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
              <IconComponent
                size={18}
                strokeWidth={2}
                color={isOpen ? '#0284c7' : '#0369a1'}
              />
            </div>

            {/* Título + estado + resumen */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
                flex: 1,
                minWidth: 0,
              }}
            >
              <span
                style={{
                  fontSize: '13.5px',
                  fontWeight: '700',
                  color: '#0f172a',
                  lineHeight: '1.25',
                }}
              >
                {sec.titulo}
              </span>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '5px',
                  fontSize: '12px',
                  lineHeight: '1.3',
                  color: colorTextoEstado,
                  minWidth: 0,
                }}
              >
                {renderEstadoIcono(estado)}
                <span
                  style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    wordBreak: 'break-word',
                  }}
                  title={texto}
                >
                  {texto}
                </span>
              </div>
            </div>

            {/* Botón de abrir / cerrar / modificar / regístralo */}
            <button
              type="button"
              disabled={isDisabled}
              onClick={() => handleToggleSeccion(sec.id)}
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
              {textoBoton}
            </button>
          </div>
        );
      })}
    </section>
  );
};

export default VistaMovilTabNavigationV1;