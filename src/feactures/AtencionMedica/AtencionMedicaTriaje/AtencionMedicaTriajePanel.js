import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import AutoCompleteInput from '../common/AutoCompleteInput';
import { AtencionMedicaTriajeService } from './AtencionMedicaTriajeService';
import { v4 as uuidv4 } from 'uuid';
import { Trash2, UserX, Search, X } from 'lucide-react';

function AtencionMedicaTriajePanel({
  content = [],
  onContentChange,
  onModalMessage,
  idPacienteSeleccionado,
  version = 'v1',
  variant = 'default',
}) {
  const title = "Signos Vitales y Biometría";
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsSearchExpanded(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const listaContenido = useMemo(() => {
    return Array.isArray(content) ? content : [];
  }, [content]);

  const contenidoOrdenado = useMemo(() => {
    return [...listaContenido].sort((a, b) => (a.prioridad || 0) - (b.prioridad || 0));
  }, [listaContenido]);

  const fetchTriajeSuggestions = useCallback(async (query) => {
    return await AtencionMedicaTriajeService.buscarEnCatalogo(query, listaContenido);
  }, [listaContenido]);

  const handleAddCustom = useCallback((item) => {
    const duplicado = listaContenido.some(
      (x) => x.nombre.toLowerCase() === item.label.toLowerCase()
    );
    if (duplicado) return;

    const maxPrioridad = listaContenido.reduce(
      (max, x) => (x.prioridad > max ? x.prioridad : max),
      0
    );

    onContentChange([
      ...listaContenido,
      {
        id: item.id || uuidv4(),
        nombre: item.label,
        valor: '',
        unidad: item.unidad || '---',
        checked: true,
        placeholder: item.placeholder || '---',
        prioridad: maxPrioridad + 1
      }
    ]);

    setIsSearchExpanded(false);
  }, [listaContenido, onContentChange]);

  const handleRemoveItem = useCallback((id) => {
    onContentChange(listaContenido.filter((x) => x.id !== id));
  }, [listaContenido, onContentChange]);

  const handleValueChange = useCallback((id, valor) => {
    onContentChange(
      listaContenido.map((item) => (item.id === id ? { ...item, valor } : item))
    );
  }, [listaContenido, onContentChange]);

  if (!idPacienteSeleccionado) {
    return (
      <div
        className="hce-panel-triaje"
        data-version={version}
        data-variant={variant}
      >
        <div className="hce-panel-triaje__empty-state">
          <UserX size={24} strokeWidth={1.8} className="hce-panel-triaje__empty-icon" />
          <h4 className="hce-panel-triaje__empty-title">
            Paciente no seleccionado
          </h4>
          <p className="hce-panel-triaje__empty-desc">
            Seleccione una cita para iniciar el registro.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="hce-panel-triaje"
      data-version={version}
      data-variant={variant}
    >
      {/* HEADER DEL PANEL */}
      <div className="hce-panel-triaje__header">
        <label className="hce-panel-triaje__title">
          {title}
        </label>

        <div ref={searchRef} className="hce-panel-triaje__search-area">
          {isSearchExpanded ? (
            <div className="hce-panel-triaje__search-expanded">
              <AutoCompleteInput
                placeholder="Añadir parámetro..."
                onSelectSuggestion={handleAddCustom}
                fetchSuggestions={fetchTriajeSuggestions}
                onModalMessage={onModalMessage}
              />
              <button
                type="button"
                onClick={() => setIsSearchExpanded(false)}
                aria-label="Cerrar buscador de parámetros"
                className="hce-panel-triaje__close-btn"
              >
                <X size={14} strokeWidth={1.8} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsSearchExpanded(true)}
              className="hce-panel-triaje__add-btn"
            >
              <Search size={13} strokeWidth={2} />
              <span>Añadir</span>
            </button>
          )}
        </div>
      </div>

      {/* LISTA DINÁMICA DE SIGNOS VITALES */}
      <div className="hce-panel-triaje__list">
        {contenidoOrdenado.length === 0 ? (
          <div className="hce-panel-triaje__list-empty">
            <p className="hce-panel-triaje__list-empty-text">
              No hay parámetros clínicos cargados. Use el buscador para añadir.
            </p>
          </div>
        ) : (
          contenidoOrdenado.map((item, index) => {
            const mostrarUnidad = item.unidad && item.unidad !== '---';

            return (
              <div key={item.id} className="hce-panel-triaje__row">
                {/* ÁREA IZQUIERDA: Eliminar + Correlativo + Nombre y Unidad */}
                <div className="hce-panel-triaje__row-left">
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    title={`Quitar ${item.nombre}`}
                    aria-label={`Quitar ${item.nombre}`}
                    className="hce-panel-triaje__remove-btn"
                  >
                    <Trash2 size={14} strokeWidth={1.8} />
                  </button>

                  <span className="hce-panel-triaje__index">
                    {index + 1}
                  </span>

                  <div className="hce-panel-triaje__label-group">
                    <span className="hce-panel-triaje__item-name">
                      {item.nombre}
                    </span>
                    {mostrarUnidad && (
                      <span className="hce-panel-triaje__item-unit">
                        ({item.unidad})
                      </span>
                    )}
                  </div>
                </div>

                {/* ÁREA DERECHA: Input de Valor */}
                <div className="hce-panel-triaje__input-wrapper">
                  <input
                    type="text"
                    placeholder={item.placeholder || '---'}
                    value={item.valor}
                    onChange={(e) => handleValueChange(item.id, e.target.value)}
                    className="hce-panel-triaje__value-input"
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default AtencionMedicaTriajePanel;