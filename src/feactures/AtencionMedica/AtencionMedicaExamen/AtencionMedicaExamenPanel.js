import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import AutoCompleteInput from '../common/AutoCompleteInput';
import { Trash2, Layers, CheckSquare, Square, Search, X } from 'lucide-react';
import { AtencionMedicaExamenService } from './AtencionMedicaExamenService';
import { v4 as uuidv4 } from 'uuid';

function AtencionMedicaExamenPanel({
  content = [],
  onContentChange,
  onModalMessage,
  diagnosticosDisponibles = [],
  version = 'v1',
  variant = 'default',
}) {
  const title = 'Plan de Trabajo / Exámenes';
  const [mostrarBuscador, setMostrarBuscador] = useState(false);
  const [tipoBusqueda, setTipoBusqueda] = useState('INDIVIDUAL'); // 'INDIVIDUAL' | 'PAQUETE'
  const [dropdownAbiertoId, setDropdownAbiertoId] = useState(null);
  const [paquetesDisponibles, setPaquetesDisponibles] = useState([]);
  const [cargandoPaquete, setCargandoPaquete] = useState(false);

  const searchRef = useRef(null);
  const dropdownRef = useRef(null);

  const listaExamenes = useMemo(() => {
    return Array.isArray(content) ? content : [];
  }, [content]);

  useEffect(() => {
    let isMounted = true;
    const cargarPaquetes = async () => {
      try {
        const lista = await AtencionMedicaExamenService.obtenerListaPaquetes();
        if (isMounted) setPaquetesDisponibles(lista || []);
      } catch (error) {
        console.error('Error al cargar lista de paquetes:', error);
      }
    };
    cargarPaquetes();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setMostrarBuscador(false);
      }
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownAbiertoId(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchExamSuggestions = useCallback(async (query) => {
    try {
      return await AtencionMedicaExamenService.buscarExamenesCatalogo(query);
    } catch (error) {
      if (onModalMessage) onModalMessage('Error al conectar con el catálogo de exámenes.');
      return [];
    }
  }, [onModalMessage]);

  const handleAddExam = useCallback((examItem) => {
    if (!examItem) return;

    const idProdReal = examItem.idProducto || examItem.id;
    const codigoReal = examItem.codigo || examItem.codigoExamen || 'S/C';
    const nombreReal = examItem.nombre || examItem.examen || examItem.label;

    const existingExam = listaExamenes.find(item =>
      String(item.idProducto) === String(idProdReal)
    );

    if (existingExam) {
      if (onModalMessage) {
        onModalMessage(`El examen "${nombreReal}" ya se encuentra en el plan de trabajo.`);
      }
      return;
    }

    const nuevoExamen = {
      id: uuidv4(),
      idProducto: idProdReal,
      codigoExamen: codigoReal,
      label: nombreReal,
      idDiagnostico: null,
      codigoCIE: ''
    };

    onContentChange([...listaExamenes, nuevoExamen]);
    setMostrarBuscador(false);
  }, [listaExamenes, onContentChange, onModalMessage]);

  const handleCargarPaquete = useCallback(async (e) => {
    const paqueteId = e.target.value;
    if (!paqueteId) return;

    const paqueteSeleccionado = paquetesDisponibles.find(
      pkg => String(pkg.idPaqueteExamen || pkg.id) === String(paqueteId)
    );

    try {
      setCargandoPaquete(true);
      const examenesDelPaquete = await AtencionMedicaExamenService.obtenerProductosPorPaquete(paqueteId);

      if (!examenesDelPaquete || examenesDelPaquete.length === 0) {
        if (onModalMessage) onModalMessage('El paquete seleccionado no contiene exámenes registrados.');
        setCargandoPaquete(false);
        e.target.value = '';
        return;
      }

      let nuevosExamenesAgregados = 0;
      const listaActualizada = [...listaExamenes];

      examenesDelPaquete.forEach(examItem => {
        const idProdReal = examItem.idProducto || examItem.id;
        const codigoReal = examItem.codigo || examItem.codigoExamen || 'S/C';
        const nombreReal = examItem.nombre || examItem.examen || examItem.label;

        const yaExiste = listaActualizada.some(item => String(item.idProducto) === String(idProdReal));

        if (!yaExiste) {
          listaActualizada.push({
            id: uuidv4(),
            idProducto: idProdReal,
            codigoExamen: codigoReal,
            label: nombreReal,
            idDiagnostico: null,
            codigoCIE: ''
          });
          nuevosExamenesAgregados++;
        }
      });

      onContentChange(listaActualizada);
      setMostrarBuscador(false);

      if (onModalMessage && nuevosExamenesAgregados > 0) {
        const nombrePkg = paqueteSeleccionado ? paqueteSeleccionado.nombrePaquete : '';
        onModalMessage(`Se añadieron ${nuevosExamenesAgregados} exámenes del paquete "${nombrePkg}".`);
      }
    } catch (error) {
      if (onModalMessage) onModalMessage('Error al obtener el detalle del paquete seleccionado.');
    } finally {
      setCargandoPaquete(false);
      e.target.value = '';
    }
  }, [listaExamenes, paquetesDisponibles, onContentChange, onModalMessage]);

  const handleSelectDiagnostico = useCallback((examId, diagObj) => {
    const listaActualizada = listaExamenes.map(item => {
      if (item.id === examId) {
        const targetDiagId = diagObj.idDiagnostico || diagObj.id;
        if (item.idDiagnostico === targetDiagId) {
          return { ...item, idDiagnostico: null, codigoCIE: '' };
        }
        return {
          ...item,
          idDiagnostico: targetDiagId,
          codigoCIE: diagObj.codigoCIE || diagObj.codigo || 'S/C'
        };
      }
      return item;
    });
    onContentChange(listaActualizada);
    setDropdownAbiertoId(null);
  }, [listaExamenes, onContentChange]);

  const handleDeleteExam = useCallback((id) => {
    const listaActualizada = listaExamenes.filter(item => item.id !== id);
    onContentChange(listaActualizada);
  }, [listaExamenes, onContentChange]);

  const individualModeClass = [
    'hce-panel-examen__mode-btn',
    tipoBusqueda === 'INDIVIDUAL' ? 'is-active' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const paqueteModeClass = [
    'hce-panel-examen__mode-btn',
    tipoBusqueda === 'PAQUETE' ? 'is-active' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className="hce-panel-examen"
      data-version={version}
      data-variant={variant}
    >
      {/* Cabecera Principal */}
      <div className="hce-panel-examen__header">
        <label className="hce-panel-examen__title">
          {title}
        </label>

        {/* Botón / Desplegable de Búsqueda */}
        <div ref={searchRef} className="hce-panel-examen__search-area">
          {mostrarBuscador ? (
            <div className="hce-panel-examen__search-box">
              <div className="hce-panel-examen__search-top">
                <div className="hce-panel-examen__mode-group">
                  <button
                    type="button"
                    onClick={() => setTipoBusqueda('INDIVIDUAL')}
                    className={individualModeClass}
                  >
                    Examen
                  </button>
                  <button
                    type="button"
                    onClick={() => setTipoBusqueda('PAQUETE')}
                    className={paqueteModeClass}
                  >
                    Paquete
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setMostrarBuscador(false)}
                  aria-label="Cerrar buscador de exámenes"
                  className="hce-panel-examen__close-btn"
                >
                  <X size={14} strokeWidth={1.8} />
                </button>
              </div>

              {tipoBusqueda === 'INDIVIDUAL' ? (
                <AutoCompleteInput
                  placeholder="Escriba el examen..."
                  onSelectSuggestion={handleAddExam}
                  fetchSuggestions={fetchExamSuggestions}
                  onModalMessage={onModalMessage}
                />
              ) : (
                <select
                  onChange={handleCargarPaquete}
                  defaultValue=""
                  disabled={cargandoPaquete}
                  className="hce-panel-examen__package-select"
                >
                  <option value="" disabled>
                    {cargandoPaquete ? 'Cargando...' : '-- Seleccionar Paquete --'}
                  </option>
                  {paquetesDisponibles.map(pkg => {
                    const pkgId = pkg.idPaqueteExamen || pkg.id;
                    return (
                      <option key={pkgId} value={pkgId}>
                        {pkg.nombrePaquete}
                      </option>
                    );
                  })}
                </select>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setMostrarBuscador(true)}
              className="hce-panel-examen__add-btn"
            >
              <Search size={13} strokeWidth={2} />
              <span>Añadir</span>
            </button>
          )}
        </div>
      </div>

      {/* Lista de Registros */}
      {listaExamenes.length > 0 && (
        <div className="hce-panel-examen__list">
          {listaExamenes.map((item, index) => {
            const tieneDxIncompleto = !item.idDiagnostico;
            const dxButtonClass = [
              'hce-panel-examen__dx-btn',
              tieneDxIncompleto ? 'is-missing' : 'is-linked',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <div key={item.id} className="hce-panel-examen__row">
                {/* Eliminar */}
                <button
                  type="button"
                  onClick={() => handleDeleteExam(item.id)}
                  title="Eliminar examen"
                  aria-label="Eliminar examen"
                  className="hce-panel-examen__remove-btn"
                >
                  <Trash2 size={14} strokeWidth={1.8} />
                </button>

                {/* Correlativo */}
                <span className="hce-panel-examen__index">
                  {index + 1}
                </span>

                {/* Bloque Clínico */}
                <div className="hce-panel-examen__body">
                  <div className="hce-panel-examen__label">
                    {item.label}
                  </div>

                  <div className="hce-panel-examen__meta">
                    <span className="hce-panel-examen__code-badge">
                      Cod: {item.codigoExamen}
                    </span>

                    <div
                      className="hce-panel-examen__dx-wrapper"
                      ref={dropdownAbiertoId === item.id ? dropdownRef : null}
                    >
                      <button
                        type="button"
                        onClick={() => setDropdownAbiertoId(dropdownAbiertoId === item.id ? null : item.id)}
                        className={dxButtonClass}
                      >
                        <Layers size={12} strokeWidth={2} />
                        <span>
                          {tieneDxIncompleto
                            ? 'Vincular Dx (Requerido)'
                            : `Dx: [${item.codigoCIE}]`}
                        </span>
                      </button>

                      {dropdownAbiertoId === item.id && (
                        <div className="hce-panel-examen__dropdown">
                          <div className="hce-panel-examen__dropdown-title">
                            Seleccione el diagnóstico asociado:
                          </div>
                          {diagnosticosDisponibles.length === 0 ? (
                            <div className="hce-panel-examen__dropdown-empty">
                              Registre diagnósticos en el panel superior.
                            </div>
                          ) : (
                            diagnosticosDisponibles.map((diag) => {
                              const diagId = diag.idDiagnostico || diag.id;
                              const codigo = diag.codigoCIE || diag.codigo || 'S/C';
                              const seleccionado = String(item.idDiagnostico) === String(diagId);
                              const optionClass = [
                                'hce-panel-examen__dropdown-option',
                                seleccionado ? 'is-selected' : '',
                              ]
                                .filter(Boolean)
                                .join(' ');

                              return (
                                <div
                                  key={diagId}
                                  onClick={() => handleSelectDiagnostico(item.id, diag)}
                                  className={optionClass}
                                >
                                  {seleccionado
                                    ? <CheckSquare size={13} color="#2563eb" />
                                    : <Square size={13} color="#94a3b8" />}
                                  <span className="hce-panel-examen__dropdown-code">
                                    [{codigo}]
                                  </span>
                                  <span className="hce-panel-examen__dropdown-text">
                                    {diag.label || diag.diagnostico || diag.descripcion}
                                  </span>
                                </div>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>

                    {item.idDiagnostico && (
                      <button
                        type="button"
                        onClick={() => handleSelectDiagnostico(item.id, { idDiagnostico: item.idDiagnostico })}
                        title="Eliminar vinculación"
                        aria-label={`Desvincular diagnóstico ${item.codigoCIE}`}
                        className="hce-panel-examen__unlink-btn"
                      >
                        <span>{item.codigoCIE}</span>
                        <span className="hce-panel-examen__unlink-x">×</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AtencionMedicaExamenPanel;