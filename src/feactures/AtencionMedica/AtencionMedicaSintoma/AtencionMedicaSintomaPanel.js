import React, { useMemo, useCallback, useRef, useEffect } from 'react';
import useVoiceRecognition from '../../../hooks/useVoiceRecognition';
import { Mic, MicOff, HeartPulse } from 'lucide-react';

/**
 * Componente optimizado para el registro de Síntomas Principales / Motivo de Consulta.
 * Adaptado para gestionar una lista de objetos [{ idSintoma, nombreSintoma }].
 */
const AtencionMedicaSintomasPanel = ({
  content = [],
  onContentChange,
  onModalMessage,
  version = 'v1',
  variant = 'default',
}) => {
  const title = 'Enfermedad / Síntomas / Motivo de Consulta';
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
      return itemTextoLibre.nombreSintoma || itemTextoLibre.descripcion || '';
    }
    return typeof content === 'string' ? content : '';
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

  const ajustarAlturaTextarea = useCallback((elemento) => {
    if (!elemento) return;
    elemento.style.height = 'auto';
    elemento.style.height = `${elemento.scrollHeight}px`;
  }, []);

  useEffect(() => {
    ajustarAlturaTextarea(textareaRef.current);
  }, [textoActual, ajustarAlturaTextarea]);

  const handleInput = (e) => {
    ajustarAlturaTextarea(e.target);
  };

  const voiceButtonClassName = [
    'hce-panel-sintomas__voice-btn',
    isListening ? 'is-listening' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const textareaClassName = [
    'hce-panel-sintomas__textarea',
    isListening ? 'is-listening' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className="hce-panel-sintomas"
      data-version={version}
      data-variant={variant}
    >
      {/* Cabecera del Panel */}
      <div className="hce-panel-sintomas__header">
        <label className="hce-panel-sintomas__title">
          {title}
        </label>

        {/* Botón de Dictado por Voz */}
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          className={voiceButtonClassName}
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
      <div className="hce-panel-sintomas__editor-wrapper">
        <textarea
          ref={textareaRef}
          rows={1}
          className={textareaClassName}
          onInput={handleInput}
          value={textoActual}
          onChange={(e) => actualizarTextoLibre(e.target.value)}
        />

        {/* Contador de caracteres */}
        <div className="hce-panel-sintomas__counter">
          <HeartPulse size={12} strokeWidth={1.8} />
          <span>{textoActual ? `${textoActual.length}` : '0'}</span>
        </div>
      </div>

      {/* Manejo de Errores de Micrófono */}
      {error && (
        <div className="hce-panel-sintomas__error">
          {error}
        </div>
      )}
    </div>
  );
};

export default AtencionMedicaSintomasPanel;