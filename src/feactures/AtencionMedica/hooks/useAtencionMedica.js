import { useState, useEffect, useCallback,useMemo } from 'react';
import AtencionMedicaService from "../AtencionMedicaService";
//import { AtencionMedicaTriajeService } from '../AtencionMedicaTriaje/AtencionMedicaTriajeService';
import { AtencionMedicaMapper } from '../AtencionMedicaMapper';
import { AtencionMedicaSectionsRegistry } from '../AtencionMedicaSectionsRegistry';
import { useAuth } from '../../../shared/context/AuthContext';

import { AtencionMedicaHistoriaClinicaDrawerService } from '../AtencionMedicaHistoriaCllinica/AtencionMedicaHistoriaClinicaDrawerService';
//import { stringify } from 'postcss';
export const ESTADOS_ATENCION = {
  BORRADOR: 'BORRADOR',
  PDF_BORRADOR: 'PENDIENTE_FIRMA',
  FIRMADO: 'FIRMADO'
};

export const useAtencionMedica = () => {
  const { user } = useAuth();
  const [cargando, setCargando] = useState(false);
  const [rutaPdfFirmado, setRutaPdfFirmado] = useState(null);
  const [urlJsonFirmadoBackend] = useState(null);

  // 🟢 ESTADO PARA ALMACENAR LAS 4 RUTAS DE PDFs
  const [documentosPdf, setDocumentosPdf] = useState({
    hc: null,
    ordenes: null,
    receta: null,
    indicaciones: null
  });

  const [estadoFirma, setEstadoFirma] = useState(ESTADOS_ATENCION.BORRADOR);
  const [estadoGuardado, setEstadoGuardado] = useState('IDLE');
  
  const [activeTab, setActiveTab] = useState(null);
  const [subTabFirma, setSubTabFirma] = useState('vista-ficha');
  const [modalMessage, setModalMessage] = useState('');
  const [isAgendaOpen, setIsAgendaOpen] = useState(false);
  const [modoImpresion, setModoImpresion] = useState('completo');
  const [pacienteActivo, setPacienteActivo] = useState(null);
  const [idUsuarioPaciente, setIdUsuarioPaciente] = useState(null);

  const [datosGuardadosExito, setDatosGuardadosExito] = useState(null);
  const [mostrarModalExito, setMostrarModalExito] = useState(false);
  
  const showModalMessage = (message) => setModalMessage(message);
  const closeModal = () => setModalMessage('');  
  
  const [patientData, setPatientData] = useState({
    name: '',
    sexo: '',
    edad: '',
    id: '',
    hc: '',
    idEspecialidad: '', 
    idPaciente: null,
    idCita: null,
    idAtencion: null,
    accionAgenda: 'ATENDER'
  });

  const [sectionsData, setSectionsData] = useState({
    PanelTriaje: [], 
    PanelAntecedentes: [],
    PanelExamenFisico: [],
    PanelSintomas: [],
    PanelTratamientos: [],
    PanelDiagnostico: [],
    PanelPlanTrabajo: [],
    PanelMedicacion: [],
    PanelAlta: [],
  });

  // 🟢 ESTADOS PARA EL DRAWER DE HISTORIA CLÍNICA CON SERVICIO DEDICADO
  const [isHistoriaClinicaOpen, setIsHistoriaClinicaOpen] = useState(false);
  const [historiaClinicaData, setHistoriaClinicaData] = useState(null);
  const [cargandoHistoriaClinica, setCargandoHistoriaClinica] = useState(false);

  // 🟢 Extraer primitivos para estabilizar la referencia
  const idUsuario = user?.idUsuario || 0;
  const idMedico = user?.idMedico || 0;
  const idEntidad = user?.idEntidad || 0;

  // 🟢 useMemo dependiente solo de valores primitivos
  const contextoUsuario = useMemo(() => ({
    idUsuario,
    idMedico,
    idEntidad,
  }), [idUsuario, idMedico, idEntidad]);

  const extraerDocumentosPdf = (data) => {
    // Mapa indexado por 'tipoDocumento' desde el arreglo 'documentos'
    const mapaDocs = (data?.documentos || []).reduce((acc, doc) => {
      if (doc?.tipoDocumento) {
        acc[doc.tipoDocumento.toLowerCase()] = doc;
      }
      return acc;
    }, {});

    const extraerInfoDoc = (claveMapa, nombreFallback, rutaFallback) => {
      const doc = mapaDocs[claveMapa] || {};
      
      // Evaluamos la URL de lectura priorizando el firmado sobre el borrador
      const urlLecturaCalculada = doc.urlLecturaFirmado 
        || doc.urlLecturaBorrador 
        || doc.urlLectura 
        || rutaFallback 
        || null;

      return {
        nombreArchivo: nombreFallback || null,
        urlLectura: urlLecturaCalculada,
        urlLecturaFirmado: doc.urlLecturaFirmado || null,
        urlLecturaBorrador: doc.urlLecturaBorrador || rutaFallback || null,
        urlSubidaFirmado: doc.urlSubidaFirmado || null
      };
    };

    return {
      hc: extraerInfoDoc('historia', data?.nombreArchivoHistoria, data?.pdfRutaHistoria),
      receta: extraerInfoDoc('receta', data?.nombreArchivoReceta, data?.pdfRutaReceta),
      ordenes: extraerInfoDoc('orden', data?.nombreArchivoOrdenes, data?.pdfRutaOrdenes),
      indicaciones: extraerInfoDoc('indicaciones', data?.nombreArchivoIndicaciones, data?.pdfRutaIndicaciones)
    };
  };  

  useEffect(() => {
    if (!patientData.id) {
      setIsAgendaOpen(true);
    }
  }, [patientData.id]);

  const guardarAtencionBorrador = useCallback(
    async (esAutoSave = false, { silencioso = false } = {}) => {
      const modoDiscreto = Boolean(esAutoSave || silencioso);

      try {
        if (modoDiscreto) {
          setEstadoGuardado('SAVING');
        } else {
          setCargando(true);
        }

        const payload = AtencionMedicaMapper.uiToApiRequest(
          patientData,
          sectionsData,
          contextoUsuario
        );
        payload.estado = ESTADOS_ATENCION.BORRADOR;

        let respuesta;
        const idAtencionExistente = patientData?.idAtencion;

        if (!idAtencionExistente) {
          respuesta = await AtencionMedicaService.crearAtencionBorrador(payload);
          if (respuesta?.idAtencion) {
            setPatientData((prev) => ({ ...prev, idAtencion: respuesta.idAtencion }));
          }
        } else {
          respuesta = await AtencionMedicaService.actualizarAtencionBorrador(
            idAtencionExistente,
            payload
          );
        }

        setEstadoFirma(respuesta.estadoFirma);
        setDocumentosPdf(extraerDocumentosPdf(respuesta));

        if (modoDiscreto) {
          setEstadoGuardado('SAVED');
        } else {
          showModalMessage('Borrador guardado correctamente.');
        }

        return respuesta;
      } catch (error) {
        console.error('Error al guardar borrador:', error);
        if (modoDiscreto) {
          setEstadoGuardado('ERROR');
        } else {
          showModalMessage(`Error al guardar borrador: ${error.message}`);
        }
      } finally {
        setCargando(false);
      }
    },
    [patientData, sectionsData, contextoUsuario]
  );

  /*
  const guardarAtencionBorrador = useCallback(async (esAutoSave = false) => {
    try {
      if (esAutoSave) {
        setEstadoGuardado('SAVING');
      } else {
        setCargando(true);
      }

      const payload = AtencionMedicaMapper.uiToApiRequest(patientData, sectionsData, contextoUsuario);
      payload.estado = ESTADOS_ATENCION.BORRADOR;
      let respuesta;
      const idAtencionExistente = patientData?.idAtencion;

      if (!idAtencionExistente) {
        respuesta = await AtencionMedicaService.crearAtencionBorrador(payload);
        if (respuesta?.idAtencion) {
          setPatientData(prev => ({ ...prev, idAtencion: respuesta.idAtencion }));
        }
      } else {
        respuesta = await AtencionMedicaService.actualizarAtencionBorrador(idAtencionExistente, payload);
      }
      setEstadoFirma(respuesta.estadoFirma);
      setDocumentosPdf(extraerDocumentosPdf(respuesta));

      if (esAutoSave) {
        setEstadoGuardado('SAVED');
      } else {
        showModalMessage("Borrador guardado correctamente.");
      }

      return respuesta;

    } catch (error) {
      console.error("Error al guardar borrador:", error);
      if (esAutoSave) {
        setEstadoGuardado('ERROR');
      } else {
        showModalMessage(`Error al guardar borrador: ${error.message}`);
      }
    } finally {
      setCargando(false);
    }
  }, [patientData, sectionsData, contextoUsuario]);
*/

/*
  const crearPdfBorrador = async () => {
    const errores = validarCamposObligatoriosClinicos();
    if (errores.length > 0) {
      showModalMessage(`No se puede generar el PDF Borrador. Faltan datos requeridos:\n• ${errores.join('\n• ')}`);
      return;
    }

    try {
      setCargando(true);
      const payload = AtencionMedicaMapper.uiToApiRequest(patientData, sectionsData, contextoUsuario);
      const resPdf = await AtencionMedicaService.prepararPdfAtencion(payload);
      if (resPdf && resPdf.idAtencion) {
        setPatientData(prev => ({ ...prev, idAtencion: resPdf.idAtencion }));
        setRutaPdfFirmado(resPdf.rutaPdfFirmado);
        setEstadoFirma(resPdf.estadoFirma);
        setDocumentosPdf(extraerDocumentosPdf(resPdf));

        showModalMessage("Atención guardada y PDF borrador generado exitosamente.");
        return resPdf;
      }
    } catch (error) {
      console.error("Error al preparar el PDF borrador:", error);
      const msg = error?.response?.data?.message || error.message;
      showModalMessage(`Error al guardar y preparar el PDF borrador: ${msg}`);
    } finally {
      setCargando(false);
    }
  };
*/
  const validarCamposObligatoriosClinicos = () => {
    const errores = [];

    const tieneTriajeIncompleto = sectionsData.PanelTriaje?.some(
      (item) => !item.valor || String(item.valor).trim() === ""
    );

    if (!sectionsData.PanelTriaje || sectionsData.PanelTriaje.length === 0 || tieneTriajeIncompleto) {
      errores.push("Triaje / Signos Vitales (Todos los campos deben tener un valor ingresado).");
    }

    if (!sectionsData.PanelAntecedentes || sectionsData.PanelAntecedentes.length === 0) {
      errores.push("Antecedentes.");
    }

    if (!sectionsData.PanelSintomas || sectionsData.PanelSintomas.length === 0) {
      errores.push("Síntomas (Anamnesis).");
    }

    if (!sectionsData.PanelExamenFisico || sectionsData.PanelExamenFisico.length === 0) {
      errores.push("Examen Físico.");
    }

    if (!sectionsData.PanelDiagnostico || sectionsData.PanelDiagnostico.length === 0) {
      errores.push("Diagnósticos (CIE-10).");
    }

    const altaDesc =
      sectionsData.PanelAlta?.[0]?.descripcionAlta?.trim() ||
      sectionsData.PanelAlta?.[0]?.nombreAlta?.trim();

    if (!sectionsData.PanelAlta || sectionsData.PanelAlta.length === 0 || !altaDesc) {
      errores.push("Indicaciones de Alta.");
    }

    return errores;
  };

  const crearPdfBorrador = async () => {
    const errores = validarCamposObligatoriosClinicos();
    if (errores.length > 0) {
      showModalMessage(
        `⚠️ No se puede generar el PDF Borrador. Complete los siguientes bloques obligatorios:\n\n• ${errores.join("\n• ")}`
      );
      return;
    }

    try {
      setCargando(true);
      const payload = AtencionMedicaMapper.uiToApiRequest(patientData, sectionsData, contextoUsuario);
      const resPdf = await AtencionMedicaService.prepararPdfAtencion(payload);

      if (resPdf && resPdf.idAtencion) {
        setPatientData((prev) => ({ ...prev, idAtencion: resPdf.idAtencion }));
        setRutaPdfFirmado(resPdf.rutaPdfFirmado);
        setEstadoFirma(resPdf.estadoFirma);
        setDocumentosPdf(extraerDocumentosPdf(resPdf));

        showModalMessage("Atención guardada y PDF borrador generado exitosamente.");
        return resPdf;
      }

      showModalMessage("No se pudo generar el PDF borrador (respuesta incompleta del servidor).");
    } catch (error) {
      console.error("Error al preparar el PDF borrador:", error);
      const msg = error?.response?.data?.message || error.message;
      showModalMessage(`Error al guardar y preparar el PDF borrador: ${msg}`);
    } finally {
      setCargando(false);
    }
  };

  const handleTriajeChange = (nuevosSignosVitales) => {
    setSectionsData(prev => ({ ...prev, PanelTriaje: nuevosSignosVitales }));
  };

  const handleSectionContentChange = (sectionName, newContent) => {
    setSectionsData(prev => ({ ...prev, [sectionName]: newContent }));
  };

  const handleSelectPaciente = async (pacienteSeleccionado) => {

    if (!pacienteSeleccionado) return;
    const idAtencionValido = Number(pacienteSeleccionado.idAtencion) > 0 
      ? Number(pacienteSeleccionado.idAtencion) 
      : null;

    const accionGatillada = idAtencionValido 
      ? 'ACTUALIZAR' 
      : (pacienteSeleccionado.accionAgenda || 'ATENDER');

    const nuevoPatientData = {
      name: pacienteSeleccionado.nombres || '',
      sexo: pacienteSeleccionado.sexo || 'N/A',
      edad: pacienteSeleccionado.edad ? `${pacienteSeleccionado.edad} años` : 'N/A',
      id: pacienteSeleccionado.idPaciente,
      idPaciente: pacienteSeleccionado.idPaciente,
      idUsuarioPaciente: pacienteSeleccionado.idUsuario,
      idCuentaAtencion: pacienteSeleccionado.idCuentaAtencion,
      idServicio: pacienteSeleccionado.idServicio,
      idEspecialidad: pacienteSeleccionado.idEspecialidad, 
      idCita: pacienteSeleccionado.idCita,
      hc: pacienteSeleccionado.nroHistoriaClinica,
      idAtencion: idAtencionValido,
      accionAgenda: accionGatillada

    };

    setPacienteActivo(pacienteSeleccionado);
    setPatientData(nuevoPatientData);
    setIdUsuarioPaciente(nuevoPatientData.idUsuarioPaciente);
     console.log("obtenerAtencionPorId PACIENTE ENCONTRADO "+JSON.stringify(nuevoPatientData.idUsuarioPacienten))

     // SI YA SE REGISTRO LA ATENCION
    if (idAtencionValido) {
      try {
        const dataAtencion = await AtencionMedicaService.obtenerAtencionPorId(idAtencionValido);
        setRutaPdfFirmado(dataAtencion.rutaPdfFirmado);
        setEstadoFirma(dataAtencion.estadoFirma);
        setDocumentosPdf(extraerDocumentosPdf(dataAtencion)); // 🟢 CARGA LAS 4 RUTAS AL RECONSULTAR ATENCIÓN
        const seccionesCargadas = AtencionMedicaSectionsRegistry.cargarPanelesDesdeApi(dataAtencion);
        setSectionsData(seccionesCargadas);
      } catch (error) {
        console.error("❌ Error al obtener la atención completa:", error);
        setSectionsData(AtencionMedicaSectionsRegistry.cargarPanelesIniciales());
      }
    } else {
      setDocumentosPdf({ hc: null, ordenes: null, receta: null, indicaciones: null });
      setSectionsData(AtencionMedicaSectionsRegistry.cargarPanelesIniciales());
    }
    setIsAgendaOpen(false);
  };

  const fullMedicalRecord = {
    patient: patientData, 
    attentionDetails: {
      ...sectionsData,
      PanelDiagnostico: Array.isArray(sectionsData.PanelDiagnostico) ? sectionsData.PanelDiagnostico : []
    },
    timestamp: new Date().toISOString(),
  };
/*
  const validarCamposObligatoriosClinicos = () => {
    const errores = [];

    const tieneTriajeIncompleto = sectionsData.PanelTriaje?.some(
      (item) => !item.valor || String(item.valor).trim() === ""
    );

    if (!sectionsData.PanelTriaje || sectionsData.PanelTriaje.length === 0 || tieneTriajeIncompleto) {
      errores.push("Triaje / Signos Vitales (Todos los campos deben tener un valor ingresado).");
    }

    if (!sectionsData.PanelAntecedentes || sectionsData.PanelAntecedentes.length === 0) {
      errores.push("Antecedentes.");
    }

    if (!sectionsData.PanelSintomas || sectionsData.PanelSintomas.length === 0) {
      errores.push("Síntomas (Anamnesis).");
    }

    if (!sectionsData.PanelExamenFisico || sectionsData.PanelExamenFisico.length === 0) {
      errores.push("Examen Físico.");
    }

    if (!sectionsData.PanelDiagnostico || sectionsData.PanelDiagnostico.length === 0) {
      errores.push("Diagnósticos (CIE-10).");
    }

    const altaDesc = sectionsData.PanelAlta?.[0]?.descripcionAlta?.trim() || sectionsData.PanelAlta?.[0]?.nombreAlta?.trim();
    if (!sectionsData.PanelAlta || sectionsData.PanelAlta.length === 0 || !altaDesc) {
      errores.push("Indicaciones de Alta.");
    }

    if (errores.length > 0) {
      showModalMessage("⚠️ No se puede guardar. Complete los siguientes bloques obligatorios:\n\n• " + errores.join("\n• "));
      return false;
    }

    return true;
  };
*/
  const handleFinalizarFlujoYRegresar = () => {
    setMostrarModalExito(false);
    setDatosGuardadosExito(null);
    setPacienteActivo(null);
    setDocumentosPdf({ hc: null, ordenes: null, receta: null, indicaciones: null });
    setPatientData({ 
      name: '',
      sexo: '',
      edad: '',
      id: '',
      hc: '',
      idPaciente: null,
      idCita: null,
      idAtencion: null,
      accionAgenda: 'ATENDER'
    });
    setSectionsData({
      PanelTriaje: [],
      PanelAntecedentes: [],
      PanelExamenFisico: [],
      PanelSintomas: [],
      PanelTratamientos: [],
      PanelDiagnostico: [],
      PanelPlanTrabajo: [],
      PanelMedicacion: [],
      PanelAlta: []
    });
    setIsAgendaOpen(true);
  };

  const imprimirFichaCompleta = () => {
    setModoImpresion('completo');
    setTimeout(() => { window.print(); }, 150);
  };

  const imprimirDocumentosPaciente = () => {
    setModoImpresion('desglosado');
    setTimeout(() => { window.print(); }, 150);
  };

  // Permite recibir el JSON ya actualizado desde la confirmación
  const refrescarEstadoFirma = useCallback(async (dataActualizada = null) => {
    try {
      setCargando(true);

      let dataAtencion = dataActualizada;

      if (!dataAtencion) {
        const idAtencion = patientData?.idAtencion;
        if (!idAtencion) return;
        dataAtencion = await AtencionMedicaService.obtenerAtencionPorId(idAtencion);
      }

      // Parámetro anti-caché para forzar al visor PDF a descargar la versión firmada de R2
      const timestamp = Date.now();

      setEstadoFirma(dataAtencion.estadoFirma);

      if (dataAtencion.rutaPdfFirmado) {
        setRutaPdfFirmado(`${dataAtencion.rutaPdfFirmado}?t=${timestamp}`);
      }

      const docs = extraerDocumentosPdf(dataAtencion);
      if (docs?.hc?.urlDescargaFirmado) {
        docs.hc.urlDescargaFirmado = `${docs.hc.urlDescargaFirmado}?t=${timestamp}`;
      }
      setDocumentosPdf(docs);

      const seccionesCargadas = AtencionMedicaSectionsRegistry.cargarPanelesDesdeApi(dataAtencion);
      setSectionsData(seccionesCargadas);

      return dataAtencion;
    } catch (error) {
      console.error("Error al refrescar estado de la atención:", error);
    } finally {
      setCargando(false);
    }
  }, [patientData?.idAtencion]);

/**
 * Abre el drawer de Historia Clínica asegurando la extracción limpia del idPaciente.
 */
  const handleOpenHistoriaClinica = async (customIdPaciente = null) => {

    // 1. Prioridad: ID pasado explícitamente como argumento,
    // seguido por la propiedad en patientData o citaData
    const idPacienteObjetivo = patientData?.idPaciente 

    // 2. Validar que exista un ID válido antes de proceder
    if (!idPacienteObjetivo) {
      console.warn("⚠️ No se pudo abrir la Historia Clínica: No se encontró un idPaciente válido en el estado actual.", {
        patientData
      });
      return;
    }

    setIsHistoriaClinicaOpen(true);
    setCargandoHistoriaClinica(true);

    try {
      // 3. Invocar al servicio enviando el idPaciente resuelto
      const dataPanel = await AtencionMedicaHistoriaClinicaDrawerService.obtenerHistoriaClinicaPaciente(idPacienteObjetivo);
      console.log("DATA PANEL    "+JSON.stringify(dataPanel))
      if (dataPanel) {
        setHistoriaClinicaData(dataPanel);
      } else {
        console.warn(`No se encontraron datos para el paciente ID: ${idPacienteObjetivo}`);
      }
    } catch (error) {
      console.error("Error al cargar la historia clínica:", error);
    } finally {
      setCargandoHistoriaClinica(false);
    }
  };

  const handleCloseHistoriaClinica = () => {
    setIsHistoriaClinicaOpen(false);
  };

  // 🟢 HANDLERS PARA COPIAR DATOS A LA ATENCIÓN MEDICA ACTIVA
  const handleCopiarAnamnesis = (textoAnamnesis) => {
    if (!textoAnamnesis) return;
    setSectionsData(prev => ({
      ...prev,
      PanelSintomas: Array.isArray(prev.PanelSintomas) 
        ? [...prev.PanelSintomas, { descripcion: textoAnamnesis }]
        : [{ descripcion: textoAnamnesis }]
    }));
    showModalMessage("Anamnesis copiada a la consulta actual.");
  };

  const handleCopiarReceta = (listaMedicamentos) => {
    if (!listaMedicamentos) return;
    const items = Array.isArray(listaMedicamentos) ? listaMedicamentos : [listaMedicamentos];
    setSectionsData(prev => ({
      ...prev,
      PanelMedicacion: Array.isArray(prev.PanelMedicacion)
        ? [...prev.PanelMedicacion, ...items]
        : [...items]
    }));
    showModalMessage("Receta copiada a la consulta actual.");
  };    
    
  return {
    setActiveTab,
    setSubTabFirma,
    setIsAgendaOpen,
    activeTab,
    subTabFirma,
    modalMessage,
    isAgendaOpen,
    modoImpresion,
    cargando,
    cargandoHistoriaClinica,
    estadoGuardado,
    datosGuardadosExito,
    mostrarModalExito,
    pacienteActivo,
    patientData,
    sectionsData,
    fullMedicalRecord,
    estadoFirma,
    urlJsonFirmadoBackend,
    rutaPdfFirmado,
    documentosPdf,
    contextoUsuario ,
    idUsuarioPaciente,
       
    handleTriajeChange,
    showModalMessage,
    closeModal,
    handleSectionContentChange,
    handleSelectPaciente,
    guardarAtencionBorrador,
    crearPdfBorrador,
    handleFinalizarFlujoYRegresar,
    imprimirFichaCompleta,
    imprimirDocumentosPaciente,
    refrescarEstadoFirma,

    isHistoriaClinicaOpen,
    setIsHistoriaClinicaOpen,
    historiaClinicaData,
    //alertasMedicas: historiaClinicaData?.alertasMedicas || [],
    alertasMedicas: historiaClinicaData?.alertasMedicas ?? [],    
    handleOpenHistoriaClinica,
    handleCloseHistoriaClinica,
    handleCopiarAnamnesis,
    handleCopiarReceta,    
  };
};

