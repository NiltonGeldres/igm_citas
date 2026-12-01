import { RefreshCw } from 'lucide-react';

import AtencionMedicaTriajePanel from '../AtencionMedicaTriaje/AtencionMedicaTriajePanel';
import AtencionMedicaAntecedentePanel from '../AtencionMedicaAntecedente/AtencionMedicaAntecedentePanel';
import AtencionMedicaSintomaPanel from '../AtencionMedicaSintoma/AtencionMedicaSintomaPanel';
import AtencionMedicaExamenFisicoPanel from '../AtencionMedicaExamenFisico/AtencionMedicaExamenFisicoPanel';
import AtencionMedicaDiagnosticoPanel from '../AtencionMedicaDiagnostico/AtencionMedicaDiagnosticoPanel';
import AtencionMedicaExamenPanel from '../AtencionMedicaExamen/AtencionMedicaExamenPanel';
import AtencionMedicaMedicamentoPanel from '../AtencionMedicaMedicamento/AtencionMedicaMedicamentoPanel';
import AtencionMedicaAltaPanel from '../AtencionMedicaAlta/AtencionMedicaAltaPanel';
import AtencionMedicaFirmaPanelV1 from '../AtencionMedicaFirma/AtencionMedicaFirmaPanelV1';
import AtencionMedicaHistoriaClinicaDrawer from '../AtencionMedicaHistoriaCllinica/AtencionMedicaHistoriaClinicaDrawer';

function VistaMovilV1({
  activeTab,
  tabsOrder,
  currentIndex,
  handlePrevTab,
  handleNextTab,
  patientData,
  sectionsData,
  cargandoTriaje,
  handleTriajeChange,
  handleSectionContentChange,
  showModalMessage,
  contextoUsuario,
  idUsuarioPaciente,
  crearPdfBorrador,
  estadoFirma,
  urlJsonFirmadoBackend,
  rutaPdfFirmado,
  documentosPdf,
  guardarAtencionBorrador,
  refrescarEstadoFirma,
  isHistoriaClinicaOpen,
  setIsHistoriaClinicaOpen,
  historiaClinicaData,
  alertasMedicas,
  handleCopiarAnamnesis,
  handleCopiarReceta,
  cardStyle,
  titleStyle,
  dotStyle,
}) {
  return (
    /* ================= VISTA MÓVIL (Pestañas / Tabs) ================= */
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        flex: 1,
        minHeight: 0,
      }}
    >
      {activeTab === 'triaje' && (
        <div style={cardStyle}>
          <h3 style={titleStyle}><span style={dotStyle} /> 1. TRIAJE & SIGNOS VITALES</h3>
          {cargandoTriaje ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px', color: '#64748b', fontSize: '13px' }}>
              <RefreshCw size={16} className="spinner-sync" style={{ marginRight: '8px' }} />
              <span>Cargando Signos Vitales...</span>
            </div>
          ) : (
            <AtencionMedicaTriajePanel
              key={`triaje-${patientData.id}-${patientData.idCita || 'nuevo'}`}
              content={sectionsData.PanelTriaje || []}
              onContentChange={handleTriajeChange}
              onModalMessage={showModalMessage}
              idPacienteSeleccionado={patientData.id}
            />
          )}
        </div>
      )}

      {activeTab === 'diseaseAndExam' && (
        <div style={cardStyle}>
          <h3 style={titleStyle}><span style={dotStyle} /> 2. ANAMNESIS / EXAMEN FÍSICO</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <AtencionMedicaSintomaPanel
              content={sectionsData.PanelSintomas}
              onContentChange={(newList) => handleSectionContentChange('PanelSintomas', newList)}
              onModalMessage={showModalMessage}
            />
            <AtencionMedicaAntecedentePanel
              content={sectionsData.PanelAntecedentes}
              onContentChange={(newList) => handleSectionContentChange('PanelAntecedentes', newList)}
              onModalMessage={showModalMessage}
            />
            <AtencionMedicaExamenFisicoPanel
              content={sectionsData.PanelExamenFisico}
              onContentChange={(newList) => handleSectionContentChange('PanelExamenFisico', newList)}
              onModalMessage={showModalMessage}
            />
          </div>
        </div>
      )}

      {activeTab === 'diagnosis' && (
        <div style={cardStyle}>
          <h3 style={titleStyle}><span style={dotStyle} /> 3. DIAGNÓSTICOS (CIE-10)</h3>
          <AtencionMedicaDiagnosticoPanel
            content={sectionsData.PanelDiagnostico}
            onContentChange={(newList) => handleSectionContentChange('PanelDiagnostico', newList)}
            onModalMessage={showModalMessage}
          />
        </div>
      )}

      {activeTab === 'exams' && (
        <div style={cardStyle}>
          <h3 style={titleStyle}><span style={dotStyle} /> 4. ÓRDENES MÉDICAS / PLAN DE TRABAJO</h3>
          <AtencionMedicaExamenPanel
            content={sectionsData.PanelPlanTrabajo}
            onContentChange={(newList) => handleSectionContentChange('PanelPlanTrabajo', newList)}
            onModalMessage={showModalMessage}
            diagnosticosDisponibles={sectionsData.PanelDiagnostico}
          />
        </div>
      )}

      {activeTab === 'medication' && (
        <div style={cardStyle}>
          <h3 style={titleStyle}><span style={dotStyle} /> 5. RECETA MÉDICA</h3>
          <AtencionMedicaMedicamentoPanel
            content={sectionsData.PanelMedicacion}
            onContentChange={(newList) => handleSectionContentChange('PanelMedicacion', newList)}
            onModalMessage={showModalMessage}
            diagnosticosDisponibles={sectionsData.PanelDiagnostico}
          />
        </div>
      )}

      {activeTab === 'discharge' && (
        <div style={cardStyle}>
          <h3 style={titleStyle}><span style={dotStyle} /> 6. ALTA Y DESTINO</h3>
          <AtencionMedicaAltaPanel
            title="Panel Alta"
            idMedicoActual={contextoUsuario.idMedico}
            idEspecialidadActual={patientData.idEspecialidad}
            content={sectionsData.PanelAlta}
            onContentChange={(newList) => handleSectionContentChange('PanelAlta', newList)}
            onModalMessage={showModalMessage}
            idUsuarioPaciente={idUsuarioPaciente}
          />
        </div>
      )}

      {activeTab === 'signature' && (
        <div style={cardStyle}>
          <h3 style={titleStyle}><span style={dotStyle} /> 7. FIRMA DIGITAL Y CIERRE</h3>
          <AtencionMedicaFirmaPanelV1
            sectionsData={sectionsData}
            patientData={patientData}
            crearPdfBorrador={crearPdfBorrador}
            showModalMessage={showModalMessage}
            estadoFirma={estadoFirma}
            jsonFirmadoUrl={urlJsonFirmadoBackend}
            rutaPdfFirmado={rutaPdfFirmado}
            documentosPdf={documentosPdf}
            guardarAtencionBorrador={guardarAtencionBorrador}
            refrescarEstadoFirma={refrescarEstadoFirma}
          />
        </div>
      )}

      <AtencionMedicaHistoriaClinicaDrawer
        isOpen={isHistoriaClinicaOpen}
        onClose={() => setIsHistoriaClinicaOpen(false)}
        patientData={patientData}
        historiaClinicaData={historiaClinicaData}
        alertasMedicas={alertasMedicas}
        onCopiarAnamnesis={handleCopiarAnamnesis}
        onCopiarReceta={handleCopiarReceta}
      />

      {/* BARRA INFERIOR DE NAVEGACIÓN EN MÓVIL 
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '6px',
          padding: '6px 4px',
          borderTop: '1px solid #e2e8f0',
        }}
      >
        <button
          type="button"
          onClick={handlePrevTab}
          disabled={currentIndex === 0}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            minHeight: '38px',
            padding: '8px 14px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            backgroundColor: currentIndex === 0 ? '#f8fafc' : '#ffffff',
            color: currentIndex === 0 ? '#94a3b8' : '#334155',
            cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
            fontWeight: '600',
            fontSize: '13px'
          }}
        >
          <ArrowLeft size={16} /> Anterior
        </button>

        <span style={{ fontSize: '13px', fontWeight: '600', color: '#475569' }}>
          Paso {currentIndex + 1} de {tabsOrder.length}
        </span>

        <button
          type="button"
          onClick={handleNextTab}
          disabled={currentIndex === tabsOrder.length - 1}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            minHeight: '38px',
            padding: '8px 14px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: currentIndex === tabsOrder.length - 1 ? '#e2e8f0' : '#0284c7',
            color: currentIndex === tabsOrder.length - 1 ? '#94a3b8' : '#ffffff',
            cursor: currentIndex === tabsOrder.length - 1 ? 'not-allowed' : 'pointer',
            fontWeight: '600',
            fontSize: '13px'
          }}
        >
          Siguiente <ArrowRight size={16} />
        </button>
      </div>
*/}

    </div>
  );
}

export default VistaMovilV1;