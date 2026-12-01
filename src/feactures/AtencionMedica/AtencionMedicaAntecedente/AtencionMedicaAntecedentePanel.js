// src/components/AtencionMedica/AtencionMedicaAntecedentesPanel.js
import React, { useMemo, useCallback, useRef, useEffect } from 'react';
import Styles from '../../../Styles';
import useVoiceRecognition from "../../../hooks/useVoiceRecognition";
import { Mic, MicOff, FileText } from 'lucide-react';

/**
 * Componente para la gestión de Antecedentes (Texto libre adaptado a estructura de lista con ID 0).
 */
const AtencionMedicaAntecedentesPanel = ({
  content = [],
  onContentChange,
  onModalMessage
}) => {
  const title = "Antecedentes";
  const textareaRef = useRef(null);

  const listaAntecedentes = useMemo(() => {
    return Array.isArray(content) ? content : [];
  }, [content]);

  const itemTextoLibre = useMemo(() => {
    return listaAntecedentes.find(
      (item) => Number(item.idAntecedente ?? item.id) === 0
    );
  }, [listaAntecedentes]);

  const textoActual = useMemo(() => {
    if (itemTextoLibre) {
      return itemTextoLibre.nombreAntecedente || itemTextoLibre.descripcion || "";
    }
    return typeof content === 'string' ? content : "";
  }, [itemTextoLibre, content]);

  const actualizarTextoLibre = useCallback((nuevoTexto) => {
    const soloCatalogo = listaAntecedentes.filter(
      (item) => Number(item.idAntecedente ?? item.id) > 0
    );

    const listaActualizada = [...soloCatalogo];

    if (nuevoTexto.trim() !== '') {
      listaActualizada.push({
        idAntecedente: 0,
        nombreAntecedente: nuevoTexto
      });
    }

    onContentChange(listaActualizada);
  }, [listaAntecedentes, onContentChange]);


const textoActualRef = useRef(textoActual);
useEffect(() => {
  textoActualRef.current = textoActual;
}, [textoActual]);

const { startListening, stopListening, isListening, error } = useVoiceRecognition(
  useCallback((transcript) => {
    const base = textoActualRef.current || '';
    const nuevoContenido = base.trim() ? `${base.trim()} ${transcript}` : transcript;
    actualizarTextoLibre(nuevoContenido);
  }, [actualizarTextoLibre]),
  onModalMessage
);
/*
  const { startListening, stopListening, isListening, error } = useVoiceRecognition(
    (transcript) => {
      const nuevoContenido = textoActual
        ? `${textoActual.trim()} ${transcript}`
        : transcript;
      actualizarTextoLibre(nuevoContenido);
    },
    onModalMessage
  );
*/
  /*
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [textoActual]);
*/
  const handleInput = (e) => {
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  return (
    <div style={Styles.medicalSection}>
      {/* Cabecera del Panel */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '8px'
        }}
      >
        <label
          style={{
            fontSize: '15px',
            fontWeight: '700',
            color: '#334155',
            lineHeight: 'var(--hce-lh-ui, 1.35)'
          }}
        >
          {title}
        </label>

        {/* Botón de Dictado por Voz */}
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            minHeight: '32px',
            backgroundColor: isListening ? '#fef2f2' : '#ffffff',
            border: isListening ? '1px solid #fecaca' : '1px solid #cbd5e1',
            borderRadius: '8px',
            padding: '4px 10px',
            color: isListening ? '#dc2626' : '#0284c7',
            fontSize: '15px',
            fontWeight: '600',
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease'
          }}
        >
          {isListening ? (
            <>
              <MicOff size={14} strokeWidth={1.85} className="animate-pulse" />
              <span>Detener</span>
            </>
          ) : (
            <>
              <Mic size={14} strokeWidth={1.85} />
              <span>Dictar</span>
            </>
          )}
        </button>
      </div>

      {/* Contenedor del Área de Texto */}
      <div style={{ position: 'relative', width: '100%' }}>
        <textarea
          ref={textareaRef}
          rows={1}
          style={{
           width: '100%',
            minHeight: '56px',
            padding: '10px 52px 24px 12px',
            borderRadius: '8px',
            border: isListening ? '1.5px solid #dc2626' : '1px solid #cbd5e1',
            backgroundColor: isListening ? '#fffafa' : '#ffffff',
            fontSize: '15px',
            color: '#0f172a',
            lineHeight: 'var(--hce-lh-body, 1.45)',
            outline: 'none',
            resize: 'none',
            overflowY: 'hidden',
            fontFamily: 'var(--hce-font-sans, inherit)',
            boxSizing: 'border-box',
            transition: 'border-color 0.15s ease, background-color 0.15s ease'
          }}
          onInput={handleInput}
          value={textoActual}
          onChange={(e) => actualizarTextoLibre(e.target.value)}
         // placeholder="HTA, RAM: Penicilina, cirugías previas..."
        />

        {/* Contador de caracteres */}
        <div
          style={{
            position: 'absolute',
            bottom: '6px',
            right: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            pointerEvents: 'none'
          }}
        >
          <FileText size={12} strokeWidth={1.8} color="#64748b" />
          <span
            style={{
              fontSize: 'var(--hce-fs-meta, 12px)',
              color: '#475569',
              fontWeight: '500',
              fontVariantNumeric: 'tabular-nums'
            }}
          >
            {textoActual ? `${textoActual.length}` : '0'}
          </span>
        </div>
      </div>

      {/* Manejo de Errores de Micrófono */}
      {error && (
        <div
          style={{
            marginTop: '6px',
            padding: '6px 10px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '6px',
            color: '#dc2626',
            fontSize: 'var(--hce-fs-meta, 12px)',
            fontWeight: '500'
          }}
        >
          {error}
        </div>
      )}
    </div>
  );
};

export default AtencionMedicaAntecedentesPanel;