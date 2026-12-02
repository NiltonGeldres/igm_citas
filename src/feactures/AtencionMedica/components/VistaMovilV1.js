import React from 'react';
import { RefreshCw, X } from 'lucide-react';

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
import AtencionMedicaHeaderMovil from './AtencionMedicaHeaderMovil';

const TITULOS_VENTANA = {
  triaje: '1. Triaje & Signos Vitales',
  diseaseAndExam: '2. Anamnesis / Examen Físico',
  diagnosis: '3. Diagnósticos (CIE-10)',
  exams: '4. Órdenes Médicas / Plan de Trabajo',
  medication: '5. Receta Médica',
  discharge: '6. Alta y Destino',
  signature: '7. Firma Digital y Cierre',
};

function VentanaEmergenteMovil({  activeTab, onClose, titleStyle, dotStyle, children }) {
  if (!activeTab) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={TITULOS_VENTANA[activeTab] || 'Panel Clínico'}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1050,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px',
        boxSizing: 'border-box',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '420px',
          maxHeight: '88dvh',
          backgroundColor: '#ffffff',
          borderRadius: '14px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 20px 35px rgba(15, 23, 42, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            padding: '12px 14px',
            borderBottom: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
          }}
        >
          <h3 style={titleStyle}>
            <span style={dotStyle} /> {TITULOS_VENTANA[activeTab] || 'Panel Clínico'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              color: '#334155',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            padding: '14px',
            overflowY: 'auto',
            flex: 1,
            minHeight: 0,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function VistaMovilV1({
  onOpenAgenda,
  setActiveTab,
  onSelectTab,
  activeTab,
  estadoGuardado,
  handleOpenHistoriaClinica,
  setIsAgendaOpen,
  patientData,
  sectionsData = {},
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
  titleStyle,
  dotStyle,
}) {
  const seleccionarTab = onSelectTab || setActiveTab;
  const cerrarVentana = () => seleccionarTab?.(null);

  return (
    /* ================= VISTA MÓVIL ================= */
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        flex: 1,
        minHeight: 0,
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {/* Cabecera Móvil */}
      <div style={{ width: '100%' }}>
        <AtencionMedicaHeaderMovil
          patientData={patientData}
          estadoGuardado={estadoGuardado}
          onOpenAgenda={() => setIsAgendaOpen(true)}
          onOpenHistoriaClinica={handleOpenHistoriaClinica}
        />
      </div>

      {/* Flujo principal: AtencionMedicaFirmaPanelV1 -> ResumenClinicoBorradorCard -> VistaMovilTabNavigationV1 */}
      <div style={{ backgroundColor: 'transparent' }}>
        <div style={{ borderTop: '1px solid rgba(2, 132, 199, 0.14)' }} />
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
          activeTab={activeTab}
          onSelectTab={seleccionarTab}
          isDisabled={!patientData?.id}
        />
      </div>

      {/* Ventana emergente a demanda según la sección activa */}
      <VentanaEmergenteMovil
        activeTab={activeTab}
        onClose={cerrarVentana}
        titleStyle={titleStyle}
        dotStyle={dotStyle}
      >
        {activeTab === 'triaje' &&
          (cargandoTriaje ? (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '20px',
                color: '#64748b',
                fontSize: '13px',
              }}
            >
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
          ))}

        {activeTab === 'diseaseAndExam' && (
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
        )}

        {activeTab === 'diagnosis' && (
          <AtencionMedicaDiagnosticoPanel
            content={sectionsData.PanelDiagnostico}
            onContentChange={(newList) => handleSectionContentChange('PanelDiagnostico', newList)}
            onModalMessage={showModalMessage}
          />
        )}

        {activeTab === 'exams' && (
          <AtencionMedicaExamenPanel
            content={sectionsData.PanelPlanTrabajo}
            onContentChange={(newList) => handleSectionContentChange('PanelPlanTrabajo', newList)}
            onModalMessage={showModalMessage}
            diagnosticosDisponibles={sectionsData.PanelDiagnostico}
          />
        )}

        {activeTab === 'medication' && (
          <AtencionMedicaMedicamentoPanel
            content={sectionsData.PanelMedicacion}
            onContentChange={(newList) => handleSectionContentChange('PanelMedicacion', newList)}
            onModalMessage={showModalMessage}
            diagnosticosDisponibles={sectionsData.PanelDiagnostico}
          />
        )}

        {activeTab === 'discharge' && (
          <AtencionMedicaAltaPanel
            title="Panel Alta"
            idMedicoActual={contextoUsuario.idMedico}
            idEspecialidadActual={patientData.idEspecialidad}
            content={sectionsData.PanelAlta}
            onContentChange={(newList) => handleSectionContentChange('PanelAlta', newList)}
            onModalMessage={showModalMessage}
            idUsuarioPaciente={idUsuarioPaciente}
          />
        )}

        {activeTab === 'signature' && (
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
        )}
      </VentanaEmergenteMovil>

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
  );
}

export default VistaMovilV1;