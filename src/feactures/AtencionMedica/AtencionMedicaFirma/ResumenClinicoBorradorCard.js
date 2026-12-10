import React from 'react';
import VistaMovilTabNavigationV1 from '../components/VistaMovilTabNavigationV1';
import VistaEscritorioTabNavigationV1 from '../components/VistaEscritorioTabNavigationV1';


export function ResumenClinicoBorradorCard({
  sourceDetails = {},
  modoNavegacion = false,
  activeTab,
  onSelectTab,
  setActiveTab,
  isDisabled = false,
  version = 'v1',
  variant = 'default',
  isMobile,

}) {
  const listaSignos = sourceDetails.PanelTriaje || [];
  const listaAntecedentes = sourceDetails.PanelAntecedentes || [];
  const listaSintomas = sourceDetails.PanelSintomas || [];
  const listaExamenFisico = sourceDetails.PanelExamenFisico || [];
  const listaDiagnosticos = sourceDetails.PanelDiagnostico || [];
  const listaExamenes = sourceDetails.PanelPlanTrabajo || [];
  const listaMedicamentos = sourceDetails.PanelMedicacion || [];
  const listaAlta = sourceDetails.PanelAlta || [];
  const anamnesisPartes = [];
console.log('SOURCE DETAIL   '+JSON.stringify(sourceDetails))
  
  if (listaSintomas.length > 0) {
    anamnesisPartes.push(
      `Síntomas: ${listaSintomas
        .map((s) => s.nombreSintoma || s.descripcion)
        .filter(Boolean)
        .join(', ')}`
    );
  }
  if (listaAntecedentes.length > 0) {
    anamnesisPartes.push(
      `Antecedentes: ${listaAntecedentes
        .map((a) => a.nombreAntecedente || a.descripcion)
        .filter(Boolean)
        .join(', ')}`
    );
  }
  if (listaExamenFisico.length > 0) {
    anamnesisPartes.push(
      `Ex. Físico: ${listaExamenFisico
        .map((ef) => ef.nombreExamenFisico || ef.descripcion)
        .filter(Boolean)
        .join(', ')}`
    );
  }

const seccionesMovil = [
  {
    id: 'triaje',
    titulo: 'Triaje / Signos Vitales',
    tieneDatos: listaSignos.length > 0,
    estado: listaSignos.length > 0 ? 'completo' : 'pendiente',
    resumenTexto:
      listaSignos.length > 0
        ? listaSignos
            .map(
              (s) =>
                `${s.nombre || 'Parámetro'}: ${s.valor ?? '-'}${
                  s.unidad ? ' ' + s.unidad : ''
                }`
            )
            .join(' · ')
        : 'Sin registros en triaje',
    lineas:
      listaSignos.length > 0
        ? listaSignos.map((s) => ({
            etiqueta: s.nombre || 'Parámetro',
            valor: `${s.valor ?? '-'}${s.unidad ? ' ' + s.unidad : ''}`,
          }))
        : [{ texto: 'Sin registros en triaje' }],
  },
  {
    id: 'diseaseAndExam',
    titulo: 'Anamnesis y Examen Físico',
    tieneDatos: anamnesisPartes.length > 0,
    estado: anamnesisPartes.length > 0 ? 'completo' : 'vacio',
    resumenTexto:
      anamnesisPartes.length > 0
        ? anamnesisPartes.join(' · ')
        : 'Sin anamnesis ni examen físico registrados',
    lineas:
      anamnesisPartes.length > 0
        ? [
            ...(listaSintomas.length > 0
              ? [
                  {
                    etiqueta: 'Síntomas',
                    valor: listaSintomas
                      .map((s) => s.nombreSintoma || s.descripcion)
                      .filter(Boolean)
                      .join(', '),
                  },
                ]
              : []),
            ...(listaAntecedentes.length > 0
              ? [
                  {
                    etiqueta: 'Antecedentes',
                    valor: listaAntecedentes
                      .map((a) => a.nombreAntecedente || a.descripcion)
                      .filter(Boolean)
                      .join(', '),
                  },
                ]
              : []),
            ...(listaExamenFisico.length > 0
              ? [
                  {
                    etiqueta: 'Ex. Físico',
                    valor: listaExamenFisico
                      .map((ef) => ef.nombreExamenFisico || ef.descripcion)
                      .filter(Boolean)
                      .join(', '),
                  },
                ]
              : []),
          ]
        : [{ texto: 'Sin anamnesis ni examen físico registrados' }],
  },
  {
    id: 'diagnosis',
    titulo: 'Diagnósticos (CIE-10)',
    tieneDatos: listaDiagnosticos.length > 0,
    estado: listaDiagnosticos.length > 0 ? 'completo' : 'critico',
    resumenTexto:
      listaDiagnosticos.length > 0
        ? listaDiagnosticos
            .map((d) => `(${d.codigoCIE || 'CIE'}) ${d.diagnostico || ''}`.trim())
            .join(' · ')
        : 'No se ha registrado ningún diagnóstico',
    lineas:
      listaDiagnosticos.length > 0
        ? listaDiagnosticos.map((d) => ({
            etiqueta: d.codigoCIE || 'CIE',
            valor: d.diagnostico || '',
          }))
        : [{ texto: 'No se ha registrado ningún diagnóstico' }],
  },
  {
    id: 'exams',
    titulo: 'Órdenes / Exámenes Auxiliares',
    tieneDatos: listaExamenes.length > 0,
    estado: listaExamenes.length > 0 ? 'completo' : 'vacio',
    resumenTexto:
      listaExamenes.length > 0
        ? listaExamenes
            .map((ex) =>
              `${ex.codigoProcedimiento ? `(${ex.codigoProcedimiento}) ` : ''}${
                ex.examen || ex.label || ''
              }`.trim()
            )
            .join(' · ')
        : 'Sin órdenes médicas',
    lineas:
      listaExamenes.length > 0
        ? listaExamenes.map((ex) => ({
            etiqueta: ex.codigoProcedimiento || '',
            valor: ex.examen || ex.label || ex.descripcion || '',
            
          }))
        : [{ texto: 'Sin órdenes médicas' }],
  },
  {
    id: 'medication',
    titulo: 'Tratamiento / Prescripción',
    tieneDatos: listaMedicamentos.length > 0,
    estado: listaMedicamentos.length > 0 ? 'completo' : 'vacio',
    resumenTexto:
      listaMedicamentos.length > 0
        ? listaMedicamentos
            .map((m) => {
              const base = m.descripcion || m.medicamento || m.nombre || '';
              const extra = [
                m.dosis ? `Dosis: ${m.dosis}` : '',
                m.via ? `Via: (${m.via})` : '',
                m.nombreFrecuenciaDosis ? ` ${m.nombreFrecuenciaDosis}` : '',
                m.periodo ? `Periodo : ${m.periodo} dias` : '',
                m.cantidadTotal ? `Cantidad Total : ${m.cantidadTotal}` : '',
              ]
                .filter(Boolean)
                .join(' ');
              return extra ? `${base} - ${extra}` : base;
            })
            .join(' · ')
        : 'Sin medicamentos prescritos',
    lineas:
      listaMedicamentos.length > 0
        ? listaMedicamentos.map((m) => {
            const base = m.descripcion || m.medicamento || m.nombre || '';
            const extra = [
                m.via ? `VIA: (${m.via})` : '',
                m.dosis ? `, DOSIS: ${m.dosis}` : '',
                m.nombreFrecuenciaDosis ? `,  ${m.nombreFrecuenciaDosis}` : '',
                m.periodo ? `, POR : ${m.periodo} dias` : '',
                m.cantidadTotal ? `, TOTAL : ${m.cantidadTotal}` : '',
                m.descripcionDiagnostico ? `, DIAG : ${m.descripcionDiagnostico}` : '',
            ]
              .filter(Boolean)
              .join(' ');
            return {
              etiqueta: base,
              valor: extra,
            };
          })
        : [{ texto: 'Sin medicamentos prescritos' }],
  },
  {
    id: 'discharge',
    titulo: 'Alta y Destino',
    tieneDatos: listaAlta.length > 0,
    estado: listaAlta.length > 0 ? 'completo' : 'vacio',
    resumenTexto:
      listaAlta.length > 0
        ? listaAlta
            .map(
              (alta) =>
                alta.descripcionAlta ||
                alta.nombreAlta ||
                alta.descripcion ||
                ''
            )
            .filter(Boolean)
            .join(' · ')
        : 'Sin alta ni destino registrados',
    lineas:
      listaAlta.length > 0
        ? listaAlta.map((alta) => ({
            texto:
              alta.descripcionAlta ||
              alta.nombreAlta ||
              alta.descripcion ||
              '',
          }))
        : [{ texto: 'Sin alta ni destino registrados' }],
  },
];


if (modoNavegacion) {
    const NavegacionComponent =
      isMobile === false ? VistaEscritorioTabNavigationV1 : VistaMovilTabNavigationV1;

    return (
      <NavegacionComponent
        secciones={seccionesMovil}
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        setActiveTab={setActiveTab}
        isDisabled={isDisabled}
        version={version}
        variant={isMobile === false ? 'compact' : variant}
      />
    );
  }



  return (
    <div style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '16px' }}>
      <h4 style={{ margin: '0 0 12px 0', fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '700' }}>
        Detalle de Información Registrada
      </h4>

    </div>
  );
}