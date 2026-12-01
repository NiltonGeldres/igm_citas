import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import AutoCompleteInput from '../common/AutoCompleteInput';
import AtencionMedicaMedicamentoDetalleModal from './AtencionMedicaMedicamentoDetalleModal';
import { v4 as uuidv4 } from 'uuid';
import { Pencil, Trash2, Layers, CheckSquare, Square, Search, X } from 'lucide-react';
import { AtencionMedicaMedicamentoService } from './AtencionMedicaMedicamentoService';

function AtencionMedicaMedicamentoPanel({
  content = [],
  onContentChange,
  onModalMessage,
  diagnosticosDisponibles = [],
  version = 'v1',
  variant = 'default',
}) {
  const title = 'Tratamiento / Medicación';
  const [mostrarBuscador, setMostrarBuscador] = useState(false);
  const [tipoBusqueda, setTipoBusqueda] = useState('INDIVIDUAL'); // 'INDIVIDUAL' | 'PAQUETE'
  const [mostrarDetalleMedicamentoModal, setMostrarDetalleMedicamentoModal] = useState(false);
  const [medicamentoActualParaEditar, setMedicamentoActualParaEditar] = useState(null);
  const [paquetesDisponibles, setPaquetesDisponibles] = useState([]);
  const [cargandoPaquete, setCargandoPaquete] = useState(false);
  const [dropdownAbiertoId, setDropdownAbiertoId] = useState(null);

  const searchRef = useRef(null);
  const dropdownRef = useRef(null);

  const listaMedicamentos = useMemo(() => {
    return Array.isArray(content) ? content : [];
  }, [content]);

  useEffect(() => {
    let isMounted = true;
    const cargarPaquetes = async () => {
      try {
        const pkgs = await AtencionMedicaMedicamentoService.obtenerListaPaquetes();
        if (isMounted) setPaquetesDisponibles(pkgs || []);
      } catch (error) {
        console.error('Error al cargar lista de paquetes de medicamentos:', error);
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

  const fetchMedicationSuggestions = useCallback(async (query) => {
    try {
      return await AtencionMedicaMedicamentoService.buscarMedicamentosCatalogo(query);
    } catch (error) {
      if (onModalMessage) onModalMessage('Error al conectar con el catálogo de medicamentos.');
      return [];
    }
  }, [onModalMessage]);

  const handleAddMedication = useCallback((medicationItem) => {
    if (!medicationItem) return;

    const existingMed = listaMedicamentos.find(item => item.descripcion === medicationItem.label);

    if (existingMed) {
      if (onModalMessage) {
        onModalMessage(`El medicamento "${medicationItem.label}" ya fue agregado. Editando posología.`);
      }
      setMedicamentoActualParaEditar(existingMed);
    } else {
      setMedicamentoActualParaEditar({
        id: uuidv4(),
        idProducto: medicationItem.idProducto,
        descripcion: medicationItem.label,
        dosis: medicationItem.dosisDefault || '',
        frecuencia: medicationItem.frecuenciaDefault || '',
        periodo: medicationItem.duracionDiasDefault || '',
        cantidad: medicationItem.cantidadPredefinida || '',
        via: medicationItem.idViaDefault || '',
        idDiagnostico: null,
        codigoCIE: ''
      });
    }
    setMostrarDetalleMedicamentoModal(true);
  }, [listaMedicamentos, onModalMessage]);

  const handleCargarPaquete = useCallback(async (e) => {
    const paqueteId = e.target.value;
    if (!paqueteId) return;

    const paqueteSeleccionado = paquetesDisponibles.find(
      pkg => String(pkg.idPaqueteExamen || pkg.id) === String(paqueteId)
    );

    try {
      setCargandoPaquete(true);
      const medicamentosAsociados = await AtencionMedicaMedicamentoService.obtenerProductosPorPaquete(paqueteId);

      if (!medicamentosAsociados || medicamentosAsociados.length === 0) {
        if (onModalMessage) onModalMessage('El paquete seleccionado no contiene medicamentos registrados.');
        setCargandoPaquete(false);
        e.target.value = '';
        return;
      }

      let nuevosAgregados = 0;
      const listaActualizada = [...listaMedicamentos];

      medicamentosAsociados.forEach(medItem => {
        const nombreMed = medItem.label || medItem.descripcion;
        const yaExiste = listaActualizada.some(
          item => item.descripcion && item.descripcion.toLowerCase() === nombreMed.toLowerCase()
        );

        if (!yaExiste) {
          listaActualizada.push({
            id: uuidv4(),
            idProducto: medItem.idProducto || medItem.id,
            descripcion: nombreMed,
            dosis: medItem.dosisDefault || '',
            frecuencia: medItem.frecuenciaDefault || '',
            periodo: medItem.duracionDiasDefault || '',
            cantidad: medItem.cantidadPredefinida || '',
            via: medItem.idViaDefault || '',
            idDiagnostico: null,
            codigoCIE: ''
          });
          nuevosAgregados++;
        }
      });

      onContentChange(listaActualizada);
      setMostrarBuscador(false);

      if (onModalMessage && nuevosAgregados > 0) {
        const nombrePkg = paqueteSeleccionado ? (paqueteSeleccionado.label || paqueteSeleccionado.nombrePaquete) : '';
        onModalMessage(`Se inyectaron ${nuevosAgregados} medicamentos del paquete "${nombrePkg}".`);
      }
    } catch (error) {
      if (onModalMessage) onModalMessage('Error al obtener el detalle del paquete seleccionado.');
    } finally {
      setCargandoPaquete(false);
      e.target.value = '';
    }
  }, [listaMedicamentos, paquetesDisponibles, onContentChange, onModalMessage]);

  const handleSaveMedicationDetails = useCallback((updatedMedication) => {
    const existingIndex = listaMedicamentos.findIndex(item => item.id === updatedMedication.id);
    const updatedList = [...listaMedicamentos];

    if (existingIndex > -1) {
      updatedList[existingIndex] = updatedMedication;
    } else {
      updatedList.push(updatedMedication);
    }

    onContentChange(updatedList);
    setMostrarDetalleMedicamentoModal(false);
    setMedicamentoActualParaEditar(null);
    setMostrarBuscador(false);
  }, [listaMedicamentos, onContentChange]);

  const handleSelectDiagnostico = useCallback((medicamentoId, diagObj) => {
    const targetDiagId = diagObj.idDiagnostico || diagObj.id;
    const codigoCieReal = diagObj.codigoCIE || diagObj.codigo || diagObj.codigoCie10 || 'S/C';

    const listaActualizada = listaMedicamentos.map(item => {
      if (item.id === medicamentoId) {
        if (String(item.idDiagnostico) === String(targetDiagId)) {
          return { ...item, idDiagnostico: null, codigoCIE: '' };
        }
        return {
          ...item,
          idDiagnostico: targetDiagId,
          codigoCIE: codigoCieReal
        };
      }
      return item;
    });

    onContentChange(listaActualizada);
    setDropdownAbiertoId(null);
  }, [listaMedicamentos, onContentChange]);

  const handleDeleteMedication = useCallback((medicamentoId) => {
    const listaActualizada = listaMedicamentos.filter(med => med.id !== medicamentoId);
    onContentChange(listaActualizada);
    if (onModalMessage) onModalMessage('Medicamento eliminado del tratamiento.');
  }, [listaMedicamentos, onContentChange, onModalMessage]);

  const individualModeClass = [
    'hce-panel-medicamento__mode-btn',
    tipoBusqueda === 'INDIVIDUAL' ? 'is-active' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const paqueteModeClass = [
    'hce-panel-medicamento__mode-btn',
    tipoBusqueda === 'PAQUETE' ? 'is-active' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className="hce-panel-medicamento"
      data-version={version}
      data-variant={variant}
    >
      {/* Cabecera Principal */}
      <div className="hce-panel-medicamento__header">
        <label className="hce-panel-medicamento__title">
          {title}
        </label>

        {/* Botón / Desplegable de Búsqueda */}
        <div ref={searchRef} className="hce-panel-medicamento__search-area">
          {mostrarBuscador ? (
            <div className="hce-panel-medicamento__search-box">
              <div className="hce-panel-medicamento__search-top">
                <div className="hce-panel-medicamento__mode-group">
                  <button
                    type="button"
                    onClick={() => setTipoBusqueda('INDIVIDUAL')}
                    className={individualModeClass}
                  >
                    Fármaco
                  </button>
                  <button
                    type="button"
                    onClick={() => setTipoBusqueda('PAQUETE')}
                    className={paqueteModeClass}
                  >
                    Receta Preconfigurada
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setMostrarBuscador(false)}
                  aria-label="Cerrar buscador de medicamentos"
                  className="hce-panel-medicamento__close-btn"
                >
                  <X size={14} strokeWidth={1.8} />
                </button>
              </div>

              {tipoBusqueda === 'INDIVIDUAL' ? (
                <AutoCompleteInput
                  placeholder="Escriba el fármaco..."
                  onSelectSuggestion={handleAddMedication}
                  fetchSuggestions={fetchMedicationSuggestions}
                  onModalMessage={onModalMessage}
                />
              ) : (
                <select
                  onChange={handleCargarPaquete}
                  defaultValue=""
                  disabled={cargandoPaquete}
                  className="hce-panel-medicamento__package-select"
                >
                  <option value="" disabled>
                    {cargandoPaquete ? 'Cargando...' : '-- Seleccionar Receta --'}
                  </option>
                  {paquetesDisponibles.map(pkg => {
                    const pkgId = pkg.idPaqueteExamen || pkg.id;
                    return (
                      <option key={pkgId} value={pkgId}>
                        {pkg.label || pkg.nombrePaquete}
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
              className="hce-panel-medicamento__add-btn"
            >
              <Search size={13} strokeWidth={2} />
              <span>Añadir</span>
            </button>
          )}
        </div>
      </div>

      {/* Lista de Registros */}
      {listaMedicamentos.length > 0 && (
        <div className="hce-panel-medicamento__list">
          {listaMedicamentos.map((item, index) => {
            const tieneDxIncompleto = !item.idDiagnostico;
            const dxButtonClass = [
              'hce-panel-medicamento__dx-btn',
              tieneDxIncompleto ? 'is-missing' : 'is-linked',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <div key={item.id} className="hce-panel-medicamento__row">
                {/* Acciones: Editar / Eliminar */}
                <div className="hce-panel-medicamento__actions">
                  <button
                    type="button"
                    onClick={() => {
                      setMedicamentoActualParaEditar(item);
                      setMostrarDetalleMedicamentoModal(true);
                    }}
                    title="Editar posología"
                    aria-label={`Editar posología de ${item.descripcion}`}
                    className="hce-panel-medicamento__edit-btn"
                  >
                    <Pencil size={14} strokeWidth={1.8} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteMedication(item.id)}
                    title="Eliminar medicamento"
                    aria-label={`Eliminar ${item.descripcion}`}
                    className="hce-panel-medicamento__remove-btn"
                  >
                    <Trash2 size={14} strokeWidth={1.8} />
                  </button>
                </div>

                {/* Correlativo */}
                <span className="hce-panel-medicamento__index">
                  {index + 1}
                </span>

                {/* Bloque Clínico */}
                <div className="hce-panel-medicamento__body">
                  <div className="hce-panel-medicamento__name">
                    {item.descripcion}
                  </div>

                  <div className="hce-panel-medicamento__meta">
                    <span className="hce-panel-medicamento__chip">
                      <span className="hce-panel-medicamento__chip-label">Vía:</span>
                      <span className="hce-panel-medicamento__chip-value hce-panel-medicamento__chip-value--via">
                        {item.via || 'N/A'}
                      </span>
                    </span>

                    <span className="hce-panel-medicamento__chip">
                      <span className="hce-panel-medicamento__chip-label">Dosis:</span>
                      <span className="hce-panel-medicamento__chip-value">
                        {item.dosis || 'N/A'}
                      </span>
                    </span>

                    <span className="hce-panel-medicamento__chip">
                      <span className="hce-panel-medicamento__chip-label">Frecuencia:</span>
                      <span className="hce-panel-medicamento__chip-value">
                        {item.frecuenciaEtiqueta || (item.frecuencia ? `Cada ${Math.round(24 / item.frecuencia)} hrs` : 'N/A')}
                      </span>
                    </span>

                    <span className="hce-panel-medicamento__chip">
                      <span className="hce-panel-medicamento__chip-label">Durante:</span>
                      <span className="hce-panel-medicamento__chip-value">
                        {item.periodo || '0'} días
                      </span>
                    </span>

                    <span className="hce-panel-medicamento__chip">
                      <span className="hce-panel-medicamento__chip-label">Total:</span>
                      <span className="hce-panel-medicamento__chip-value">
                        {item.cantidad || 0} und.
                      </span>
                    </span>

                    <div
                      className="hce-panel-medicamento__dx-wrapper"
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
                            : `Dx: [${item.codigoCIE || 'S/C'}]`}
                        </span>
                      </button>

                      {dropdownAbiertoId === item.id && (
                        <div className="hce-panel-medicamento__dropdown">
                          <div className="hce-panel-medicamento__dropdown-title">
                            Seleccione el diagnóstico asociado:
                          </div>
                          {diagnosticosDisponibles.length === 0 ? (
                            <div className="hce-panel-medicamento__dropdown-empty">
                              Registre diagnósticos en el panel superior.
                            </div>
                          ) : (
                            diagnosticosDisponibles.map((diag) => {
                              const diagId = diag.idDiagnostico || diag.id;
                              const codigo = diag.codigoCIE || diag.codigo || diag.codigoCie10 || 'S/C';
                              const seleccionado = String(item.idDiagnostico) === String(diagId);
                              const optionClass = [
                                'hce-panel-medicamento__dropdown-option',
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
                                  <span className="hce-panel-medicamento__dropdown-code">
                                    [{codigo}]
                                  </span>
                                  <span className="hce-panel-medicamento__dropdown-text">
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
                        className="hce-panel-medicamento__unlink-btn"
                      >
                        <span>{item.codigoCIE}</span>
                        <span className="hce-panel-medicamento__unlink-x">×</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {mostrarDetalleMedicamentoModal && (
        <AtencionMedicaMedicamentoDetalleModal
          medication={medicamentoActualParaEditar}
          onClose={() => {
            setMostrarDetalleMedicamentoModal(false);
            setMedicamentoActualParaEditar(null);
          }}
          onSave={handleSaveMedicationDetails}
          showMessage={onModalMessage}
        />
      )}
    </div>
  );
}

export default AtencionMedicaMedicamentoPanel;