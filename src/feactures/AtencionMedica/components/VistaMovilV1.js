import React, { useState, useEffect } from 'react';
import { RefreshCw, X, Save, Check } from 'lucide-react';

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

const FUENTE_MOVIL =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

const estiloTituloModalMovil = {
  fontFamily: FUENTE_MOVIL,
  fontSize: '14px',
  fontWeight: '600',
  lineHeight: '1.3',
  letterSpacing: '-0.005em',
  color: '#111827',
  margin: 0,
  display: 'flex',
  alignItems: 'center',
  gap: '7px',
  textTransform: 'none',
};

function VentanaEmergenteMovil({
  activeTab,
  onClose,
  dotStyle,
  estadoGuardado,
  guardarAtencionBorrador,
  children,
}) {
  const [confirmacionRapida, setConfirmacionRapida] = useState(false);

  useEffect(() => {
    setConfirmacionRapida(false);
  }, [activeTab]);

  useEffect(() => {
    if (!confirmacionRapida) return;
    const timer = setTimeout(() => setConfirmacionRapida(false), 2200);
    return () => clearTimeout(timer);
  }, [confirmacionRapida]);

  if (!activeTab) return null;

  const estadoNormalizado = String(estadoGuardado || '').toLowerCase();
  const estaGuardando = estadoNormalizado === 'saving';
  const estaGuardado = estadoNormalizado === 'saved';

  const handleGuardarRapido = async () => {
    if (!guardarAtencionBorrador || estaGuardando) return;
    setConfirmacionRapida(true);
    await guardarAtencionBorrador(false, { silencioso: true });
  };

  const mostrarFooterGuardado = activeTab !== 'signature';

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
        fontFamily: FUENTE_MOVIL,
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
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
          fontFamily: FUENTE_MOVIL,
        }}
      >
        {/* Cabecera del modal */}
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
          <h3 style={estiloTituloModalMovil}>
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
              fontFamily: FUENTE_MOVIL,
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Cuerpo del panel */}
        <div
          style={{
            padding: '14px',
            overflowY: 'auto',
            flex: 1,
            minHeight: 0,
            fontFamily: FUENTE_MOVIL,
            fontSize: '13px',
            lineHeight: '1.4',
            color: '#1f2937',
          }}
        >
          {children}
        </div>

        {/* Guardado rápido dentro del panel */}
        {mostrarFooterGuardado && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              padding: '10px 14px',
              borderTop: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc',
              fontFamily: FUENTE_MOVIL,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11.5px',
                fontWeight: '600',
                lineHeight: '1.25',
                color: estaGuardando
                  ? '#0284c7'
                  : estaGuardado || confirmacionRapida
                  ? '#16a34a'
                  : '#6b7280',
                minWidth: 0,
              }}
            >
              {(estaGuardado || confirmacionRapida) && !estaGuardando && <Check size={13} />}
              <span>
                {estaGuardando
                  ? 'Guardando...'
                  : confirmacionRapida || estaGuardado
                  ? 'Borrador guardado'
                  : 'Listo para guardar'}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
              <button
                type="button"
                onClick={handleGuardarRapido}
                disabled={estaGuardando}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: '1px solid #0284c7',
                  backgroundColor: estaGuardando ? '#e2e8f0' : '#0284c7',
                  color: estaGuardando ? '#64748b' : '#ffffff',
                  fontFamily: FUENTE_MOVIL,
                  fontSize: '12px',
                  fontWeight: '600',
                  lineHeight: '1.2',
                  cursor: estaGuardando ? 'not-allowed' : 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <Save size={13} />
                <span>Guardar borrador</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: '7px 11px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  color: '#374151',
                  fontFamily: FUENTE_MOVIL,
                  fontSize: '12px',
                  fontWeight: '500',
                  lineHeight: '1.2',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function VistaMovilV1({
  isMobile,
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
<div
      className="hce-movil-scope"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        flex: 1,
        minHeight: 0,
        width: '100%',
        boxSizing: 'border-box',
        fontFamily: FUENTE_MOVIL,
        fontSize: '13px',
        lineHeight: '1.4',
        color: '#111827',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
      }}
    >
      <div style={{ width: '100%' }}>
        <AtencionMedicaHeaderMovil
          patientData={patientData}
          estadoGuardado={estadoGuardado}
          onOpenAgenda={() => setIsAgendaOpen(true)}
          onOpenHistoriaClinica={handleOpenHistoriaClinica}
        />
      </div>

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
          isMobile={isMobile}
        />
      </div>

      <VentanaEmergenteMovil
        activeTab={activeTab}
        onClose={cerrarVentana}
        titleStyle={titleStyle}
        dotStyle={dotStyle}
        estadoGuardado={estadoGuardado}
        guardarAtencionBorrador={guardarAtencionBorrador}
      >
        {activeTab === 'triaje' &&
          (cargandoTriaje ? (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '20px',
                color: '#6b7280',
                fontFamily: FUENTE_MOVIL,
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