export function construirSeccionesResumen(sourceDetails = {}) {
  const listaSignos = Array.isArray(sourceDetails.PanelTriaje) ? sourceDetails.PanelTriaje : [];
  const listaAntecedentes = Array.isArray(sourceDetails.PanelAntecedentes) ? sourceDetails.PanelAntecedentes : [];
  const listaSintomas = Array.isArray(sourceDetails.PanelSintomas) ? sourceDetails.PanelSintomas : [];
  const listaExamenFisico = Array.isArray(sourceDetails.PanelExamenFisico) ? sourceDetails.PanelExamenFisico : [];
  const listaDiagnosticos = Array.isArray(sourceDetails.PanelDiagnostico) ? sourceDetails.PanelDiagnostico : [];
  const listaExamenes = Array.isArray(sourceDetails.PanelPlanTrabajo) ? sourceDetails.PanelPlanTrabajo : [];
  const listaMedicamentos = Array.isArray(sourceDetails.PanelMedicacion) ? sourceDetails.PanelMedicacion : [];
  const listaAlta = Array.isArray(sourceDetails.PanelAlta) ? sourceDetails.PanelAlta : [];

  const anamnesisPartes = [];
  if (listaSintomas.length > 0) {
    anamnesisPartes.push(
      `Síntomas: ${listaSintomas.map((s) => s.nombreSintoma || s.descripcion).filter(Boolean).join(', ')}`
    );
  }
  if (listaAntecedentes.length > 0) {
    anamnesisPartes.push(
      `Antecedentes: ${listaAntecedentes.map((a) => a.nombreAntecedente || a.descripcion).filter(Boolean).join(', ')}`
    );
  }
  if (listaExamenFisico.length > 0) {
    anamnesisPartes.push(
      `Ex. Físico: ${listaExamenFisico.map((ef) => ef.nombreExamenFisico || ef.descripcion).filter(Boolean).join(', ')}`
    );
  }

  return [
    {
      id: 'triaje',
      titulo: 'Triaje / Signos Vitales',
      tieneDatos: listaSignos.length > 0,
      estado: listaSignos.length > 0 ? 'completo' : 'pendiente',
      resumenTexto:
        listaSignos.length > 0
          ? listaSignos
              .map((s) => `${s.nombre || 'Parámetro'}: ${s.valor ?? '-'}${s.unidad ? ` ${s.unidad}` : ''}`)
              .join(' | ')
          : 'Sin registros en triaje',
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
              .join(' | ')
          : 'No se ha registrado ningún diagnóstico',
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
                `${ex.codigoProcedimiento ? `(${ex.codigoProcedimiento}) ` : ''}${ex.examen || ex.label || ''}`.trim()
              )
              .join(' | ')
          : 'Sin órdenes médicas',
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
                  m.via ? `(${m.via})` : '',
                  m.frecuencia ? `cada ${m.frecuencia}` : '',
                  m.periodo ? `por ${m.periodo}` : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return extra ? `${base} - ${extra}` : base;
              })
              .join(' | ')
          : 'Sin medicamentos prescritos',
    },
    {
      id: 'discharge',
      titulo: 'Alta y Destino',
      tieneDatos: listaAlta.length > 0,
      estado: listaAlta.length > 0 ? 'completo' : 'vacio',
      resumenTexto:
        listaAlta.length > 0
          ? listaAlta
              .map((alta) => alta.descripcionAlta || alta.nombreAlta || alta.descripcion || '')
              .filter(Boolean)
              .join(' | ')
          : 'Sin alta ni destino registrados',
    },
  ];
}