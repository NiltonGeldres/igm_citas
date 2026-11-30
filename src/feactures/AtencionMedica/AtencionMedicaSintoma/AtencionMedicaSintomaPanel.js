// src/components/AtencionMedica/AtencionMedicaSintomasPanel.js
import React, { useMemo, useCallback, useRef, useEffect } from 'react';
import Styles from '../../../Styles';
import useVoiceRecognition from "../../../hooks/useVoiceRecognition";
import { Mic, MicOff, HeartPulse } from 'lucide-react';

/**
 * Componente optimizado para el registro de Síntomas Principales / Motivo de Consulta.
 * Adaptado para gestionar una lista de objetos [{ idSintoma, nombreSintoma }].
 */
const AtencionMedicaSintomasPanel = ({
  content = [],
  onContentChange,
  onModalMessage
}) => {
  const title = "Enfermedad Actual / Síntomas Principales / Motivo de Consulta";
  const textareaRef = useRef(null);

  const listaSintomas = useMemo(() => {
    return Array.isArray(content) ? content : [];
  }, [content]);

  const itemTextoLibre = useMemo(() => {
    return listaSintomas.find(
      (item) => Number(item.idSintoma ?? item.id) === 0
    );
  }, [listaSintomas]);

  const textoActual = useMemo(() => {
    if (itemTextoLibre) {
      return itemTextoLibre.nombreSintoma || itemTextoLibre.descripcion || "";
    }
    return typeof content === 'string' ? content : "";
  }, [itemTextoLibre, content]);

  const actualizarTextoLibre = useCallback((nuevoTexto) => {
    const soloCatalogo = listaSintomas.filter(
      (item) => Number(item.idSintoma ?? item.id) > 0
    );

    const listaActualizada = [...soloCatalogo];

    if (nuevoTexto.trim() !== '') {
      listaActualizada.push({
        idSintoma: 0,
        nombreSintoma: nuevoTexto
      });
    }

    onContentChange(listaActualizada);
  }, [listaSintomas, onContentChange]);

  const { startListening, stopListening, isListening, error } = useVoiceRecognition(
    (transcript) => {
      const nuevoContenido = textoActual
        ? `${textoActual.trim()} ${transcript}`
        : transcript;
      actualizarTextoLibre(nuevoContenido);
    },
    onModalMessage
  );

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [textoActual]);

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
          alignItems: 'flex-start',
          gap: '8px',
          marginBottom: '8px'
        }}
      >
        <label
          style={{
            fontSize: 'var(--hce-fs-label, 13px)',
            fontWeight: '700',
            color: '#334155',
            lineHeight: 'var(--hce-lh-ui, 1.35)',
            flex: 1,
            minWidth: 0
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
            fontSize: 'var(--hce-fs-meta, 12px)',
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
          rows={2}
          style={{
            width: '100%',
            minHeight: '56px',
            padding: '10px 52px 24px 12px',
            borderRadius: '8px',
            border: isListening ? '1.5px solid #dc2626' : '1px solid #cbd5e1',
            backgroundColor: isListening ? '#fffafa' : '#ffffff',
            fontSize: 'var(--hce-fs-body, 15px)',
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
          placeholder="Escriba o dicte los signos y síntomas cardinales referidos por el paciente (ej: cefalea, alzas térmicas, dolor abdominal...)"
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
          <HeartPulse size={12} strokeWidth={1.8} color="#64748b" />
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

export default AtencionMedicaSintomasPanel;