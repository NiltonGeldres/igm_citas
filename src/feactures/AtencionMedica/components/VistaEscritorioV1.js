import { RefreshCw, Save } from 'lucide-react';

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
import AtencionMedicaHeaderEscritorio from './AtencionMedicaHeaderEscritorio';

function VistaEscritorioV1({
  onOpenAgenda,
  setActiveTab,
  activeTab,
  estadoGuardado,
  handleOpenHistoriaClinica,


  setIsAgendaOpen,              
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
  cardStylePCFixed,
  cardHeaderStyle,
  titleStyle,
  dotStyle,
  pkiBadgeStyle,
}) {
  return (
    
<div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
      {/* 1. CABECERA SUPERIOR DE ESCRITORIO */}
      <div style={{ width: '100%' }}>
        <AtencionMedicaHeaderEscritorio
          patientData={patientData}
          estadoGuardado={estadoGuardado}
          onOpenAgenda={() => setIsAgendaOpen(true)}
          onOpenHistoriaClinica={handleOpenHistoriaClinica}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      </div>

    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '16px',
      alignItems: 'stretch'
    }}>


      <div style={cardStylePCFixed}>
        <div style={cardHeaderStyle}>
          <h3 style={titleStyle}><span style={dotStyle} /> 1. TRIAJE & SIGNOS VITALES</h3>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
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
      </div>

      <div style={cardStylePCFixed}>
        <div style={cardHeaderStyle}>
          <h3 style={titleStyle}><span style={dotStyle} /> 2. ANAMNESIS / EXAMEN FÍSICO</h3>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '4px' }}>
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

      <div style={cardStylePCFixed}>
        <div style={cardHeaderStyle}>
          <h3 style={titleStyle}><span style={dotStyle} /> 3. DIAGNÓSTICOS (CIE-10)</h3>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <AtencionMedicaDiagnosticoPanel
            content={sectionsData.PanelDiagnostico}
            onContentChange={(newList) => handleSectionContentChange('PanelDiagnostico', newList)}
            onModalMessage={showModalMessage}
          />
        </div>
      </div>

      <div style={cardStylePCFixed}>
        <div style={cardHeaderStyle}>
          <h3 style={titleStyle}><span style={dotStyle} /> 4. ÓRDENES MÉDICAS / PLAN DE TRABAJO</h3>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <AtencionMedicaExamenPanel
            content={sectionsData.PanelPlanTrabajo}
            onContentChange={(newList) => handleSectionContentChange('PanelPlanTrabajo', newList)}
            onModalMessage={showModalMessage}
            diagnosticosDisponibles={sectionsData.PanelDiagnostico}
          />
        </div>
      </div>

      <div style={cardStylePCFixed}>
        <div style={cardHeaderStyle}>
          <h3 style={titleStyle}><span style={dotStyle} /> 5. RECETA MÉDICA</h3>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <AtencionMedicaMedicamentoPanel
            content={sectionsData.PanelMedicacion}
            onContentChange={(newList) => handleSectionContentChange('PanelMedicacion', newList)}
            onModalMessage={showModalMessage}
            diagnosticosDisponibles={sectionsData.PanelDiagnostico}
          />
        </div>
      </div>

      <div style={cardStylePCFixed}>
        <div style={cardHeaderStyle}>
          <h3 style={titleStyle}><span style={dotStyle} /> 6. ALTA Y DESTINO</h3>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <AtencionMedicaAltaPanel
            title="Panel Alta"
            content={sectionsData.PanelAlta}
            onContentChange={(newList) => handleSectionContentChange('PanelAlta', newList)}
            idMedicoActual={contextoUsuario.idMedico}
            nombreMedicoActual={contextoUsuario.nombreMedicoActual}
            nombreEspecialidadActual={contextoUsuario.nombreEspecialidadActual}
            idEspecialidadActual={patientData.idEspecialidad}
            onModalMessage={showModalMessage}
            idUsuarioPaciente={idUsuarioPaciente}
          />
        </div>
      </div>

      <div style={{ gridColumn: '1 / -1', ...cardStyle, display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={cardHeaderStyle}>
          <h3 style={titleStyle}><span style={dotStyle} /> 7. CIERRE Y FIRMA DIGITAL</h3>
          <span style={pkiBadgeStyle}>Refirma PKI</span>
        </div>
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
      
      {/* 3. BOTÓN GUARDAR FLOTANTE */}
      {patientData?.idPaciente && (estadoFirma === "BORRADOR" || !estadoFirma) && (
        <button
          type="button"
          onClick={guardarAtencionBorrador}
          className="hce-floating-action-button"
          title="Finalizar y Guardar Atención"
          aria-label="Finalizar y Guardar Atención"
        >
          <Save size={28} color="#ffffff" strokeWidth={2} />
          <span className="fab-tooltip">{"Guardar atencion borrador" || "Guardar nueva atencion"}</span>
        </button>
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
    </div>
 </div>

  );
}

export default VistaEscritorioV1;