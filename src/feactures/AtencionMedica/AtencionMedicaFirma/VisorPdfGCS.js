import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  UploadCloud,
  AlertTriangle,
  FileText,
  Pill,
  ClipboardList,
  Microscope,
} from 'lucide-react';
import { useAuth } from '../../../shared/context/AuthContext';

import {
  solicitarAccesoCarpetaEntrada,
  guardarPDFsEnCarpetaEntrada,
  solicitarAccesoCarpetaSalida,
  leerPDFsDeCarpetaSalida,
} from '../../FirmaDigital/hooks/useFileSystemRefirma';

const DOCUMENT_TABS = [
  { id: 'hc', label: 'HC', icon: FileText, title: 'Historia Clínica' },
  { id: 'receta', label: 'Receta', icon: Pill, title: 'Receta Médica' },
  { id: 'ordenes', label: 'Orden', icon: ClipboardList, title: 'Órdenes Médicas' },
  { id: 'indicaciones', label: 'Indicación', icon: Microscope, title: 'Indicaciones Médicas' },
];

const TITULOS_POR_DOC = {
  hc: 'Atención de Consulta Externa (HC)',
  receta: 'Receta Médica',
  ordenes: 'Órdenes Médicas',
  indicaciones: 'Indicaciones Médicas',
};

const isMobileDevice = () => {
  if (typeof window === 'undefined') return false;

  const userAgent = navigator.userAgent || navigator.vendor || window.opera;
  const mobileRegex = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i;
  const isMacTouch = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;

  return mobileRegex.test(userAgent) || isMacTouch;
};

function useIsNarrowScreen() {
  const [isNarrow, setIsNarrow] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsNarrow(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return isNarrow;
}

export function VisorPdfGCS({
  urlPdfFirmado,
  titulo,
  vistaDocumento,
  setVistaDocumento,
  estadoFirma,
  atencionData,
  documentosPdf = {},
  onInvocarReFirma,
  onProcesarFirmadosSalida,
  onRefrescarEstadoFirma,
  showModalMessage,
}) {
  const { dirEntrada, dirSalida, setDirEntrada, setDirSalida } = useAuth();
  const isNarrow = useIsNarrowScreen();

  const [docInterno, setDocInterno] = useState('hc');
  const documentoActual = vistaDocumento ?? docInterno;

  const handleSeleccionarDocumento = (idDoc) => {
    if (typeof setVistaDocumento === 'function') {
      setVistaDocumento(idDoc);
    } else {
      setDocInterno(idDoc);
    }
  };

  const [procesandoFirma, setProcesandoFirma] = useState(false);
  const [cargandoSalida, setCargandoSalida] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [errorMovil, setErrorMovil] = useState(false);
  const baseUrl = process.env.REACT_APP_URL_ARCHIVOS || '';

  const obtenerUrlPorDocumento = (idDoc) => {
    const entradaDoc = documentosPdf?.[idDoc];

    if (typeof entradaDoc === 'string' && entradaDoc.trim()) {
      return entradaDoc.trim();
    }

    if (entradaDoc && typeof entradaDoc === 'object') {
      const urlObjeto =
        entradaDoc.urlFirmado ||
        entradaDoc.urlLectura ||
        entradaDoc.urlLecturaBorrador ||
        entradaDoc.urlPdf ||
        entradaDoc.url;
      if (urlObjeto) return urlObjeto;
    }

    if (idDoc === 'hc') {
      return (
        documentosPdf?.urlHistoriaPdf ||
        documentosPdf?.urlHcPdf ||
        (documentoActual === 'hc' ? urlPdfFirmado : null)
      );
    }
    if (idDoc === 'receta') {
      return documentosPdf?.urlRecetaPdf || (documentoActual === 'receta' ? urlPdfFirmado : null);
    }
    if (idDoc === 'ordenes') {
      return (
        documentosPdf?.urlOrdenesPdf ||
        documentosPdf?.urlOrdenPdf ||
        (documentoActual === 'ordenes' ? urlPdfFirmado : null)
      );
    }
    if (idDoc === 'indicaciones') {
      return (
        documentosPdf?.urlIndicacionesPdf ||
        documentosPdf?.urlIndicacionPdf ||
        (documentoActual === 'indicaciones' ? urlPdfFirmado : null)
      );
    }

    return urlPdfFirmado || null;
  };

  const obtenerUrlCompleta = (path) => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return `${path}#toolbar=0&navpanes=0`;
    }

    const pathLimpia = path.startsWith('/') ? path.substring(1) : path;
    const baseLimpia = baseUrl.endsWith('/') ? baseUrl.substring(0, baseUrl.length - 1) : baseUrl;
    return `${baseLimpia}/${pathLimpia}#toolbar=0&navpanes=0`;
  };

  const urlSeleccionada = obtenerUrlPorDocumento(documentoActual);
  const urlAbsoluta = obtenerUrlCompleta(urlSeleccionada);
  const tituloActual = titulo || TITULOS_POR_DOC[documentoActual] || 'Documento PDF';

  const estadoUpper = (estadoFirma || '').toUpperCase();
  const esPendiente = estadoUpper === 'PENDIENTE_FIRMA' || estadoUpper === 'PDF_BORRADOR';

  // Flujo Unificado: Prepara la carpeta, limpia, copia el lote e invoca ReFirma automáticamente
  const handleEjecutarPreparacionYFirma = async () => {
    if (isMobileDevice()) {
      setErrorMovil(true);
      showModalMessage?.('Este proceso solo se realiza en equipos de escritorio.');
      return;
    }
    setErrorMovil(false);

    if (procesandoFirma) return;

    let handleActual = dirEntrada;

    if (!handleActual) {
      handleActual = await solicitarAccesoCarpetaEntrada();
      if (!handleActual) {
        showModalMessage?.('Debes seleccionar la carpeta de ENTRADA de ReFirma para continuar.');
        return;
      }
      setDirEntrada(handleActual);
    }

    try {
      setProcesandoFirma(true);
      setProgreso(0);

      const idAtencion = atencionData?.idAtencion || atencionData?.id || 'atencion';

      const urlHc =
        documentosPdf?.hc?.urlLecturaBorrador ||
        documentosPdf?.hc?.urlLectura ||
        documentosPdf?.urlHistoriaPdf;
      const urlReceta =
        documentosPdf?.receta?.urlLecturaBorrador ||
        documentosPdf?.receta?.urlLectura ||
        documentosPdf?.urlRecetaPdf;
      const urlOrdenes =
        documentosPdf?.ordenes?.urlLecturaBorrador ||
        documentosPdf?.ordenes?.urlLectura ||
        documentosPdf?.urlOrdenesPdf;
      const urlIndicaciones =
        documentosPdf?.indicaciones?.urlLecturaBorrador ||
        documentosPdf?.indicaciones?.urlLectura ||
        documentosPdf?.urlIndicacionesPdf;

      const loteDocumentos = [
        {
          id: `${idAtencion}_hc`,
          urlPdfBorrador: urlHc,
          nombreArchivo:
            documentosPdf?.hc?.nombreArchivo || `atencion_${idAtencion}_historia-borrador.pdf`,
        },
        {
          id: `${idAtencion}_receta`,
          urlPdfBorrador: urlReceta,
          nombreArchivo:
            documentosPdf?.receta?.nombreArchivo || `atencion_${idAtencion}_receta-borrador.pdf`,
        },
        {
          id: `${idAtencion}_ordenes`,
          urlPdfBorrador: urlOrdenes,
          nombreArchivo:
            documentosPdf?.ordenes?.nombreArchivo || `atencion_${idAtencion}_orden-borrador.pdf`,
        },
        {
          id: `${idAtencion}_indicaciones`,
          urlPdfBorrador: urlIndicaciones,
          nombreArchivo:
            documentosPdf?.indicaciones?.nombreArchivo ||
            `atencion_${idAtencion}_indicaciones-borrador.pdf`,
        },
      ].filter((doc) => Boolean(doc.urlPdfBorrador));

      if (loteDocumentos.length === 0) {
        showModalMessage?.('No se encontraron URLs válidas de PDF en el lote para firmar.');
        return;
      }

      // 1. Limpia y copia los PDFs nuevos a la carpeta de entrada local
      await guardarPDFsEnCarpetaEntrada(handleActual, loteDocumentos, (porcentaje) => {
        setProgreso(porcentaje);
      });

      // 2. Invoca automáticamente ReFirma
      //if (typeof onInvocarReFirma === 'function') {
      // onInvocarReFirma();
      //}
    } catch (error) {
      console.error('Error al procesar la firma en lote:', error);
      showModalMessage?.(
        'Error al guardar los archivos en la carpeta de entrada o ejecutar ReFirma.'
      );
    } finally {
      setProcesandoFirma(false);
    }
  };

  // Cargar firmados desde la carpeta de salida
  const handleCargarFirmadosSalida = async () => {
    if (isMobileDevice()) {
      showModalMessage?.('Este proceso solo se realiza en equipos de escritorio.');
      return;
    }

    let handleSalidaActual = dirSalida;

    if (!handleSalidaActual) {
      handleSalidaActual = await solicitarAccesoCarpetaSalida();
      if (!handleSalidaActual) {
        showModalMessage?.(
          'Debes seleccionar la carpeta de SALIDA de ReFirma para procesar los firmados.'
        );
        return;
      }
      setDirSalida(handleSalidaActual);
    }

    try {
      setCargandoSalida(true);
      const archivosFirmados = await leerPDFsDeCarpetaSalida(handleSalidaActual);
      console.log('archivosFirmados:   ' + JSON.stringify(archivosFirmados));

      if (!archivosFirmados || archivosFirmados.length === 0) {
        showModalMessage?.('No se encontraron documentos PDF firmados en la carpeta de salida.');
        return;
      }

      if (typeof onProcesarFirmadosSalida === 'function') {
        await onProcesarFirmadosSalida(archivosFirmados);

        // Limpieza de la carpeta de salida tras una subida exitosa
        for await (const entry of handleSalidaActual.values()) {
          if (entry.kind === 'file') {
            await handleSalidaActual.removeEntry(entry.name);
          }
        }
      } else {
        showModalMessage?.('Se leyeron los archivos pero no hay una función de carga registrada.');
      }
    } catch (error) {
      console.error('Error al leer la carpeta de salida:', error);
      showModalMessage?.(
        'Error al leer o limpiar los documentos firmados de la carpeta de salida.'
      );
    } finally {
      setCargandoSalida(false);
    }
  };

  const disabledActions = procesandoFirma || cargandoSalida;

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        height: isNarrow ? '540px' : '650px',
        borderRadius: '8px',
        overflow: 'hidden',
        border: '1px solid #cbd5e1',
        boxSizing: 'border-box',
      }}
    >
      {errorMovil && (
        <div
          style={{
            backgroundColor: '#fef3c7',
            borderBottom: '1px solid #f59e0b',
            color: '#92400e',
            padding: isNarrow ? '6px 10px' : '8px 16px',
            fontSize: isNarrow ? '11px' : '12px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <AlertTriangle size={isNarrow ? 14 : 16} color="#d97706" style={{ flexShrink: 0 }} />
          <span>Este proceso solo se realiza en equipos de escritorio.</span>
        </div>
      )}

      {/* Cabecera superior de acciones */}
      <div
        style={{
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: isNarrow ? '6px 8px' : '8px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '6px',
          boxSizing: 'border-box',
        }}
      >
        {!isNarrow && (
          <span
            style={{
              fontWeight: '700',
              fontSize: '13px',
              color: '#38bdf8',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {tituloActual}
          </span>
        )}

        {esPendiente && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: isNarrow ? 'space-between' : 'flex-end',
              width: isNarrow ? '100%' : 'auto',
              gap: isNarrow ? '5px' : '8px',
            }}
          >
            {/* Único botón de Preparación y Lanzamiento Automático */}
            <button
              type="button"
              onClick={handleEjecutarPreparacionYFirma}
              disabled={disabledActions}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: isNarrow ? '4px' : '6px',
                flex: isNarrow ? '1 1 auto' : '0 0 auto',
                backgroundColor: procesandoFirma ? '#94a3b8' : '#16a34a',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                padding: isNarrow ? '5px 7px' : '6px 14px',
                fontSize: isNarrow ? '10px' : '12px',
                fontWeight: '700',
                whiteSpace: 'nowrap',
                cursor: disabledActions ? 'not-allowed' : 'pointer',
                boxShadow: '0 2px 4px rgba(22, 163, 74, 0.3)',
              }}
              title="Preparar lote y abrir ReFirma"
            >
              <UploadCloud size={isNarrow ? 12 : 14} />
              <span>
                {procesandoFirma
                  ? isNarrow
                    ? `Preparando (${progreso}%)...`
                    : `Preparando lote (${progreso}%)...`
                  : 'PREPARAR Y FIRMAR'}
              </span>
            </button>

            {/* Botón para procesar los documentos ya firmados de la salida */}
            <button
              type="button"
              onClick={handleCargarFirmadosSalida}
              disabled={disabledActions}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: isNarrow ? '4px' : '6px',
                flex: isNarrow ? '1 1 auto' : '0 0 auto',
                backgroundColor: cargandoSalida ? '#94a3b8' : '#0284c7',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                padding: isNarrow ? '5px 7px' : '6px 14px',
                fontSize: isNarrow ? '10px' : '12px',
                fontWeight: '700',
                whiteSpace: 'nowrap',
                cursor: disabledActions ? 'not-allowed' : 'pointer',
                boxShadow: '0 2px 4px rgba(2, 132, 199, 0.3)',
              }}
              title="Procesar documentos firmados desde la carpeta de salida"
            >
              <UploadCloud size={isNarrow ? 12 : 14} />
              <span>{cargandoSalida ? 'Procesando...' : 'CARGAR FIRMADOS'}</span>
            </button>

            {onRefrescarEstadoFirma && (
              <button
                type="button"
                onClick={onRefrescarEstadoFirma}
                disabled={disabledActions}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#1e293b',
                  color: '#94a3b8',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  padding: isNarrow ? '5px 6px' : '6px 8px',
                  cursor: disabledActions ? 'not-allowed' : 'pointer',
                }}
                title="Refrescar estado de firma"
              >
                <RefreshCw size={isNarrow ? 12 : 13} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* En móvil: barra horizontal pequeña encima del visor */}
      {isNarrow && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '4px',
            width: '100%',
            padding: '5px 6px',
            backgroundColor: '#1e293b',
            borderBottom: '1px solid #334155',
            boxSizing: 'border-box',
          }}
        >
          {DOCUMENT_TABS.map((item) => {
            const isSelected = documentoActual === item.id;
            const Icono = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSeleccionarDocumento(item.id)}
                title={item.title}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '3px',
                  padding: '4px 3px',
                  borderRadius: '5px',
                  border: isSelected ? '1px solid #38bdf8' : '1px solid #334155',
                  backgroundColor: isSelected ? '#0284c7' : '#334155',
                  color: '#ffffff',
                  fontSize: '10px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  minWidth: 0,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                <Icono size={12} color="#ffffff" style={{ flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Cuerpo del visor: barra lateral en PC, visor a todo el ancho en móvil */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'row',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        {!isNarrow && (
          <aside
            style={{
              width: '110px',
              flexShrink: 0,
              backgroundColor: '#1e293b',
              padding: '20px 10px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px',
            }}
          >
            <span
              style={{
                fontSize: '10px',
                color: '#94a3b8',
                fontWeight: '700',
                letterSpacing: '0.5px',
              }}
            >
              DOCUMENTOS
            </span>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                width: '100%',
                alignItems: 'center',
              }}
            >
              {DOCUMENT_TABS.map((item) => {
                const isSelected = documentoActual === item.id;
                const Icono = item.icon;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSeleccionarDocumento(item.id)}
                    title={item.title}
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '16px',
                      border: isSelected ? '2px solid #0284c7' : '1px solid #334155',
                      backgroundColor: isSelected ? '#0284c7' : '#334155',
                      color: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                      cursor: 'pointer',
                      boxShadow: isSelected
                        ? '0 4px 12px rgba(2, 132, 199, 0.4)'
                        : 'none',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <Icono size={20} color="#ffffff" />
                    <span style={{ fontSize: '11px', fontWeight: '600', color: '#ffffff' }}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        <div
          style={{
            flex: 1,
            minHeight: 0,
            minWidth: 0,
            backgroundColor: '#f1f5f9',
            padding: isNarrow ? '4px' : '12px',
            display: 'flex',
            justifyContent: 'center',
            boxSizing: 'border-box',
          }}
        >
          {!urlAbsoluta ? (
            <div
              style={{
                padding: '40px 12px',
                textAlign: 'center',
                color: '#64748b',
                fontSize: isNarrow ? '12px' : '14px',
              }}
            >
              No hay documento PDF disponible para previsualizar.
            </div>
          ) : (
            <iframe
              key={urlAbsoluta}
              src={urlAbsoluta}
              width="100%"
              height="100%"
              title={tituloActual}
              style={{
                border: 'none',
                borderRadius: '4px',
                backgroundColor: '#ffffff',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default VisorPdfGCS;