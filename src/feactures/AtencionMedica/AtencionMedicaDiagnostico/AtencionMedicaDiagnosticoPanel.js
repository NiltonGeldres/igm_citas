import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import AutoCompleteInput from '../common/AutoCompleteInput';
import { Trash2, Search, X } from 'lucide-react';
import { AtencionMedicaDiagnosticoService } from './AtencionMedicaDiagnosticoService';
import { useAuth } from '../../../shared/context/AuthContext';

function AtencionMedicaDiagnosticoPanel({
  content = [],
  onContentChange,
  onModalMessage,
  version = 'v1',
  variant = 'default',
}) {
  const title = 'Diagnóstico';
  const { catalogoGlobal } = useAuth();
  const [mostrarBuscador, setMostrarBuscador] = useState(false);
  const searchRef = useRef(null);

  const tiposDiagnostico = useMemo(() => {
    return catalogoGlobal?.catalogoTipoDiagnostico || [];
  }, [catalogoGlobal]);

  const listaDiagnosticos = useMemo(() => {
    return Array.isArray(content) ? content : [];
  }, [content]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setMostrarBuscador(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchDiagnosisSuggestions = useCallback(async (query) => {
    try {
      return await AtencionMedicaDiagnosticoService.buscarDiagnosticosCatalogo(query);
    } catch (error) {
      if (onModalMessage) onModalMessage('Error al conectar con el catálogo de diagnósticos.');
      return [];
    }
  }, [onModalMessage]);

  const handleAddDiagnosis = useCallback((diagnosisItem) => {
    const existingDiagnosis = listaDiagnosticos.find(
      item => item.codigoCIE === diagnosisItem.codigoCIE
    );

    if (existingDiagnosis) {
      if (onModalMessage) {
        onModalMessage(`El diagnóstico "${diagnosisItem.label}" [${diagnosisItem.codigoCIE}] ya se encuentra agregado.`);
      }
      return;
    }

    const nuevoDiagnostico = {
      id: diagnosisItem.id,
      label: diagnosisItem.label,
      diagnostico: diagnosisItem.label,
      codigoCIE: diagnosisItem.codigoCIE || '',
      clasificacion: ''
    };

    onContentChange([...listaDiagnosticos, nuevoDiagnostico]);
    setMostrarBuscador(false);
  }, [listaDiagnosticos, onContentChange, onModalMessage]);

  const handleClasificacionChange = useCallback((id, nuevaClasificacion) => {
    const listaActualizada = listaDiagnosticos.map(item => {
      if (item.id === id) return { ...item, clasificacion: nuevaClasificacion };
      return item;
    });
    onContentChange(listaActualizada);
  }, [listaDiagnosticos, onContentChange]);

  const handleDeleteDiagnosis = useCallback((id) => {
    const listaActualizada = listaDiagnosticos.filter(item => item.id !== id);
    onContentChange(listaActualizada);
  }, [listaDiagnosticos, onContentChange]);

  return (
    <div
      className="hce-panel-diagnostico"
      data-version={version}
      data-variant={variant}
    >
      {/* Cabecera Principal */}
      <div className="hce-panel-diagnostico__header">
        <label className="hce-panel-diagnostico__title">
          {title}
        </label>

        {/* Botón / Buscador */}
        <div ref={searchRef} className="hce-panel-diagnostico__search-area">
          {mostrarBuscador ? (
            <div className="hce-panel-diagnostico__search-expanded">
              <AutoCompleteInput
                placeholder="Escribe el diagnóstico..."
                onSelectSuggestion={handleAddDiagnosis}
                fetchSuggestions={fetchDiagnosisSuggestions}
                onModalMessage={onModalMessage}
              />
              <button
                type="button"
                onClick={() => setMostrarBuscador(false)}
                aria-label="Cerrar buscador de diagnósticos"
                className="hce-panel-diagnostico__close-btn"
              >
                <X size={14} strokeWidth={1.8} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setMostrarBuscador(true)}
              className="hce-panel-diagnostico__add-btn"
            >
              <Search size={13} strokeWidth={2} />
              <span>Añadir</span>
            </button>
          )}
        </div>
      </div>

      {/* Lista de Diagnósticos Cargados */}
      {listaDiagnosticos.length > 0 && (
        <div className="hce-panel-diagnostico__list">
          {listaDiagnosticos.map((item, index) => {
            const sinClasificacion = !item.clasificacion;
            const selectClassName = [
              'hce-panel-diagnostico__select',
              sinClasificacion ? 'is-missing' : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <div key={item.id} className="hce-panel-diagnostico__row">
                {/* 1. Acción: Eliminación */}
                <button
                  type="button"
                  onClick={() => handleDeleteDiagnosis(item.id)}
                  title="Eliminar diagnóstico"
                  aria-label="Eliminar diagnóstico"
                  className="hce-panel-diagnostico__remove-btn"
                >
                  <Trash2 size={14} strokeWidth={1.8} />
                </button>

                {/* 2. Correlativo Numérico */}
                <span className="hce-panel-diagnostico__index">
                  {index + 1}
                </span>

                {/* 3. Contenedor Clínico de Doble Fila */}
                <div className="hce-panel-diagnostico__body">
                  <div className="hce-panel-diagnostico__label">
                    {item.label || item.diagnostico}
                  </div>

                  <div className="hce-panel-diagnostico__meta">
                    <span className="hce-panel-diagnostico__cie-code">
                      {item.codigoCIE || 'S/C'}
               8
               '0876321'     </span>

                    <select
                      value={item.clasificacion}
                      onChange={(e) => handleClasificacionChange(item.id, e.target.value)}
                      className={selectClassName}
                    >
                      <option value="">-- Tipo --</option>
                      {tiposDiagnostico.map((tipo) => (
                        <option
                          key={tipo.idDiagnosticoSubclasificacion}
                          value={tipo.idDiagnosticoSubclasificacion}
                        >
                          {tipo.descripcion}
                        </option>
                      ))}
                    </select>

                    {sinClasificacion && (
                      <span className="hce-panel-diagnostico__required-badge">
                        Requerido
                      </span>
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

export default AtencionMedicaDiagnosticoPanel;