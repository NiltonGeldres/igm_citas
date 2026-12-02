import { useState, useEffect } from 'react';
import { Calendar, ArrowRight, X, Save } from 'lucide-react';

import MessageModal from './common/MessageModal';
import { AgendaPage } from '../../apps/medicos-app/pages/AgendaPage';
import ModalExitoFirma from './AtencionMedicaFirma/ModalExitoFirma';
import VistaEscritorioV1 from './components/VistaEscritorioV1';
import VistaMovilV1 from './components/VistaMovilV1';

import { useAtencionContext } from '../../apps/medicos-app/context/AtencionProvider';
import AtencionMedicaHeader from './components/AtencionMedicaHeader';

import './styles/medico-app-hce.css';

const TABS_ORDER = [
  'triaje',
  'diseaseAndExam',
  'diagnosis',
  'exams',
  'medication',
  'discharge',
  'signature'
];

const cardStylePCFixed = {
  backgroundColor: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: '12px',
  padding: '16px',
  boxShadow: 'none',
  display: 'flex',
  flexDirection: 'column',
  height: '350px'
};

const cardHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '10px',
  paddingBottom: '8px',
  borderBottom: '1px solid #f1f5f9'
};

const pkiBadgeStyle = {
  backgroundColor: '#f0fdf4',
  color: '#166534',
  fontSize: '12px',
  fontWeight: '600',
  padding: '3px 10px',
  borderRadius: '12px',
  border: '1px solid #bbf7d0'
};

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return isMobile;
}

function AtencionMedicaForm() {
  const {
    activeTab,
    setActiveTab,
    modalMessage,
    isAgendaOpen,
    setIsAgendaOpen,
    modoImpresion,
    datosGuardadosExito,
    mostrarModalExito,
    patientData,
    sectionsData,
    estadoGuardado,
    cargandoTriaje,
    estadoFirma,
    urlJsonFirmadoBackend,
    rutaPdfFirmado,
    documentosPdf,
    handleTriajeChange,
    guardarAtencionBorrador,
    closeModal,
    handleSectionContentChange,
    handleSelectPaciente,
    crearPdfBorrador,
    handleFinalizarFlujoYRegresar,
    showModalMessage,
    refrescarEstadoFirma,
    contextoUsuario,
    idUsuarioPaciente,
    isHistoriaClinicaOpen,
    setIsHistoriaClinicaOpen,
    historiaClinicaData,
    alertasMedicas,
    handleOpenHistoriaClinica,
    handleCopiarAnamnesis,
    handleCopiarReceta,
  } = useAtencionContext();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!patientData?.id) {
      setIsAgendaOpen(true);
    } else {
      setIsAgendaOpen(false);
    }
  }, [patientData?.id, setIsAgendaOpen]);

  const handleSelectPacienteAndClose = (paciente) => {
    handleSelectPaciente(paciente);
    setIsAgendaOpen(false);
  };

  const currentIndex = TABS_ORDER.indexOf(activeTab);
  const handlePrevTab = () => {
    if (currentIndex > 0) {
      setActiveTab(TABS_ORDER[currentIndex - 1]);
    }
  };
  const handleNextTab = () => {
    if (currentIndex < TABS_ORDER.length - 1) {
      setActiveTab(TABS_ORDER[currentIndex + 1]);
    }
  };

  return (
    <div
      className="main-layout-hce fullscreen-process-mode"
      style={{
        flex: 1,
        minHeight: 0,
        width: '100%',
        maxWidth: '100%',
        padding: isMobile ? '6px 8px 88px' : '10px 16px 24px',
        backgroundColor: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        gap: isMobile ? '6px' : '12px',
        boxSizing: 'border-box',
        fontSize: isMobile ? '14px' : '14px',
        lineHeight: '1.4',
      }}
    >
      {/* 1. SECCIÓN FIJA SUPERIOR 
      <AtencionMedicaHeader
        patientData={patientData}
        estadoGuardado={estadoGuardado}
        onOpenAgenda={() => setIsAgendaOpen(true)}
        onOpenHistoriaClinica={handleOpenHistoriaClinica}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
*/}
      {/* 2. ÁREA CENTRAL */}
      <div
        className="scrollable-content-container-hce"
        style={{
          padding: isMobile ? '4px 0 92px 0' : '16px',
          backgroundColor: '#f8fafc',
          flex: 1,
          minHeight: 0,
          width: '100%',
          maxWidth: '100%',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
        }}
      >
        {patientData.id ? (
          isMobile ? (
            <VistaMovilV1
              handleOpenHistoriaClinica={handleOpenHistoriaClinica}
              setIsAgendaOpen={setIsAgendaOpen}
              estadoGuardado={estadoGuardado}
              onOpenHistoriaClinica={handleOpenHistoriaClinica}
              setActiveTab={setActiveTab}
              activeTab={activeTab}
              tabsOrder={TABS_ORDER}
              currentIndex={currentIndex}
              handlePrevTab={handlePrevTab}
              handleNextTab={handleNextTab}
              patientData={patientData}
              sectionsData={sectionsData}
              cargandoTriaje={cargandoTriaje}
              handleTriajeChange={handleTriajeChange}
              handleSectionContentChange={handleSectionContentChange}
              showModalMessage={showModalMessage}
              contextoUsuario={contextoUsuario}
              idUsuarioPaciente={idUsuarioPaciente}
              crearPdfBorrador={crearPdfBorrador}
              estadoFirma={estadoFirma}
              urlJsonFirmadoBackend={urlJsonFirmadoBackend}
              rutaPdfFirmado={rutaPdfFirmado}
              documentosPdf={documentosPdf}
              guardarAtencionBorrador={guardarAtencionBorrador}
              refrescarEstadoFirma={refrescarEstadoFirma}
              isHistoriaClinicaOpen={isHistoriaClinicaOpen}
              setIsHistoriaClinicaOpen={setIsHistoriaClinicaOpen}
              historiaClinicaData={historiaClinicaData}
              alertasMedicas={alertasMedicas}
              handleCopiarAnamnesis={handleCopiarAnamnesis}
              handleCopiarReceta={handleCopiarReceta}
              cardStyle={cardStyle}
              titleStyle={titleStyle}
              dotStyle={dotStyle}
            />
          ) : (
            <VistaEscritorioV1
              handleOpenHistoriaClinica={handleOpenHistoriaClinica}
              setIsAgendaOpen={setIsAgendaOpen}
              setActiveTab={setActiveTab}
              activeTab={activeTab}
              patientData={patientData}
              estadoGuardado={estadoGuardado}
              onOpenHistoriaClinica={handleOpenHistoriaClinica}
              sectionsData={sectionsData}
              cargandoTriaje={cargandoTriaje}
              handleTriajeChange={handleTriajeChange}
              handleSectionContentChange={handleSectionContentChange}
              showModalMessage={showModalMessage}
              contextoUsuario={contextoUsuario}
              idUsuarioPaciente={idUsuarioPaciente}
              crearPdfBorrador={crearPdfBorrador}
              estadoFirma={estadoFirma}
              urlJsonFirmadoBackend={urlJsonFirmadoBackend}
              rutaPdfFirmado={rutaPdfFirmado}
              documentosPdf={documentosPdf}
              guardarAtencionBorrador={guardarAtencionBorrador}
              refrescarEstadoFirma={refrescarEstadoFirma}
              isHistoriaClinicaOpen={isHistoriaClinicaOpen}
              setIsHistoriaClinicaOpen={setIsHistoriaClinicaOpen}
              historiaClinicaData={historiaClinicaData}
              alertasMedicas={alertasMedicas}
              handleCopiarAnamnesis={handleCopiarAnamnesis}
              handleCopiarReceta={handleCopiarReceta}
              cardStyle={cardStyle}
              cardStylePCFixed={cardStylePCFixed}
              cardHeaderStyle={cardHeaderStyle}
              titleStyle={titleStyle}
              dotStyle={dotStyle}
              pkiBadgeStyle={pkiBadgeStyle}
            />
          )
        ) : (
          <div className="hce-waiting-placeholder" style={{ padding: '24px 16px', margin: '0' }}>
            <p style={{ margin: '0 0 16px 0', fontSize: '14px', color: '#475569' }}>
              Por favor, seleccione un paciente de la lista de citas para cargar su atención.
            </p>
            <button
              type="button"
              onClick={() => setIsAgendaOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#0066FF',
                color: '#FFFFFF',
                fontSize: '14px',
                fontWeight: '600',
                padding: '10px 18px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Calendar size={16} />
              <span>Ver Lista de Citas</span>
              <ArrowRight size={14} />
            </button>
          </div>
        )}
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

      {/* 4. MODAL FLOTANTE DE CITAS */}
      {isAgendaOpen && (
        <div style={{
          position: 'fixed',
          top: '58px', left: 0, right: 0, bottom: '60px',
          backgroundColor: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(2px)',
          zIndex: 900,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '12px'
        }}>
          <div style={{
            width: '100%', maxWidth: '460px', maxHeight: '100%',
            backgroundColor: '#FFFFFF', borderRadius: '16px',
            boxShadow: '0 10px 28px rgba(0, 0, 0, 0.18)',
            display: 'flex', flexDirection: 'column', overflow: 'hidden',
            border: '1px solid #E2E8F0', animation: 'fadeInUp 0.2s ease-out'
          }}>
            <div style={{
              padding: '14px 18px', borderBottom: '1px solid #F1F5F9',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              backgroundColor: '#FFFFFF'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={18} color="#0066FF" />
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#0F172A' }}>
                  Lista de Citas Médicas
                </h3>
              </div>
              {patientData.id && (
                <button
                  type="button"
                  onClick={() => setIsAgendaOpen(false)}
                  style={{ background: 'transparent', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px' }}
                  aria-label="Cerrar Citas"
                >
                  <X size={18} />
                </button>
              )}
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
              <AgendaPage onSelectPaciente={handleSelectPacienteAndClose} />
            </div>
          </div>
        </div>
      )}

      {/* ESTILOS DE IMPRESIÓN Y ANIMACIONES */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .print-hidden { display: block; }
        @media print {
          body * { visibility: hidden !important; }
          #documento-clinico-pdf, #documento-clinico-pdf * {
            visibility: ${modoImpresion === 'completo' ? 'visible' : 'hidden'} !important;
          }
          #documento-clinico-pdf {
            position: absolute; left: 0; top: 0; width: 100%; display: ${modoImpresion === 'completo' ? 'block' : 'none'} !important;
          }
          #documentos-desglosados-paciente, #documentos-desglosados-paciente * {
            visibility: ${modoImpresion === 'desglosado' ? 'visible' : 'hidden'} !important;
          }
          #documentos-desglosados-paciente {
            position: absolute; left: 0; top: 0; width: 100%; display: ${modoImpresion === 'desglosado' ? 'block' : 'none'} !important;
          }
          .no-print { display: none !important; }
          .print-hidden { display: none !important; }
          @page { size: A4 portrait; margin: 10mm 15mm; }
        }
      `}</style>

      <MessageModal message={modalMessage} onClose={closeModal} />
      <ModalExitoFirma
        isOpen={mostrarModalExito}
        documentos={datosGuardadosExito?.documentos}
        onCerrar={handleFinalizarFlujoYRegresar}
      />
    </div>
  );
}

const cardStyle = {
  backgroundColor: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: '12px',
  padding: '14px',
  boxShadow: 'none',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px'
};

const titleStyle = {
  fontSize: '13.5px',
  fontWeight: '700',
  color: '#0f172a',
  margin: '0 0 4px 0',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  textTransform: 'uppercase'
};

const dotStyle = {
  width: '8px',
  height: '8px',
  borderRadius: '50%',
  backgroundColor: '#0284c7',
  display: 'inline-block'
};

export default AtencionMedicaForm;