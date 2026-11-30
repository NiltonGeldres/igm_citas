import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import Styles from '../../../Styles';
import AutoCompleteInput from '../common/AutoCompleteInput';
import { AtencionMedicaTriajeService } from './AtencionMedicaTriajeService';
import { v4 as uuidv4 } from 'uuid';
import { Trash2, UserX, Search, X } from 'lucide-react';

function AtencionMedicaTriajePanel({
  content = [],
  onContentChange,
  onModalMessage,
  idPacienteSeleccionado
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
      <div style={Styles.medicalSection}>
        <div
          style={{
            textAlign: 'center',
            padding: '18px 12px',
            backgroundColor: '#f8fafc',
            border: '1px dashed #cbd5e1',
            borderRadius: '8px'
          }}
        >
          <UserX size={24} strokeWidth={1.8} color="#64748b" />
          <h4 style={{ fontSize: '14px', color: '#334155', margin: '6px 0 3px 0', fontWeight: '600' }}>
            Paciente no seleccionado
          </h4>
          <p style={{ fontSize: '12.5px', color: '#64748b', margin: 0 }}>
            Seleccione una cita para iniciar el registro.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={Styles.medicalSection}>
      {/* HEADER DEL PANEL */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '10px',
          minHeight: '32px',
          gap: '8px'
        }}
      >
        <label
          style={{
            fontSize: '13px',
            fontWeight: '700',
            color: '#334155',
            lineHeight: '1.3'
          }}
        >
          {title}
        </label>

        <div ref={searchRef} style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
          {isSearchExpanded ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', width: '230px', maxWidth: '100%' }}>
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
                style={{
                  border: '1px solid #e2e8f0',
                  background: '#ffffff',
                  color: '#475569',
                  cursor: 'pointer',
                  padding: '6px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={14} strokeWidth={1.8} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsSearchExpanded(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                minHeight: '32px',
                backgroundColor: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                padding: '4px 10px',
                color: '#0284c7',
                fontSize: '12.5px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <Search size={13} strokeWidth={2} />
              <span>Añadir</span>
            </button>
          )}
        </div>
      </div>

      {/* LISTA DINÁMICA DE SIGNOS VITALES */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          overflow: 'hidden'
        }}
      >
        {contenidoOrdenado.length === 0 ? (
          <div style={{ padding: '18px 12px', textAlign: 'center' }}>
            <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>
              No hay parámetros clínicos cargados. Use el buscador para añadir.
            </p>
          </div>
        ) : (
          contenidoOrdenado.map((item, index) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 10px',
                gap: '8px',
                backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc',
                borderBottom: index === contenidoOrdenado.length - 1 ? 'none' : '1px solid #e2e8f0'
              }}
            >
              {/* ÁREA IZQUIERDA: Eliminar + Correlativo + Nombre y Unidad */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                <button
                  type="button"
                  onClick={() => handleRemoveItem(item.id)}
                  title={`Quitar ${item.nombre}`}
                  aria-label={`Quitar ${item.nombre}`}
                  style={{
                    border: '1px solid transparent',
                    background: 'transparent',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: '5px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '6px',
                    flexShrink: 0
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#fef2f2';
                    e.currentTarget.style.color = '#dc2626';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#64748b';
                  }}
                >
                  <Trash2 size={14} strokeWidth={1.8} />
                </button>

                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '22px',
                    height: '22px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: '700',
                    backgroundColor: '#f1f5f9',
                    color: '#334155',
                    border: '1px solid #e2e8f0',
                    flexShrink: 0
                  }}
                >
                  {index + 1}
                </span>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', minWidth: 0, flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontSize: '13.5px',
                      fontWeight: '600',
                      color: '#0f172a',
                      lineHeight: '1.35',
                      wordBreak: 'break-word'
                    }}
                  >
                    {item.nombre}
                  </span>
                  <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '500', flexShrink: 0 }}>
                    ({item.unidad})
                  </span>
                </div>
              </div>

              {/* ÁREA DERECHA: Input de Valor */}
              <div style={{ width: '96px', flexShrink: 0 }}>
                <input
                  type="text"
                  placeholder={item.placeholder || '---'}
                  value={item.valor}
                  onChange={(e) => handleValueChange(item.id, e.target.value)}
                  style={{
                    width: '100%',
                    minHeight: '36px',
                    padding: '6px 8px',
                    fontSize: '14px',
                    textAlign: 'center',
                    fontWeight: '700',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    outline: 'none',
                    color: '#0f172a',
                    backgroundColor: '#ffffff',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default AtencionMedicaTriajePanel;