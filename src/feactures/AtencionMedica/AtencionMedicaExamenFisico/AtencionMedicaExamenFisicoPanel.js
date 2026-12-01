import React, { useMemo, useCallback, useRef, useEffect } from 'react';
import useVoiceRecognition from '../../../hooks/useVoiceRecognition';
import { Mic, MicOff, Activity } from 'lucide-react';

/**
 * Componente optimizado para el registro del Examen Físico.
 * Adaptado para gestionar una lista de objetos [{ idExamenFisico, nombreExamenFisico }].
 */
const AtencionMedicaExamenFisicoPanel = ({
  content = [],
  onContentChange,
  onModalMessage,
  version = 'v1',
  variant = 'default',
}) => {
  const title = 'Examen Físico';
  const textareaRef = useRef(null);

  const listaExamenFisico = useMemo(() => {
    return Array.isArray(content) ? content : [];
  }, [content]);

  const itemTextoLibre = useMemo(() => {
    return listaExamenFisico.find(
      (item) => Number(item.idExamenFisico ?? item.id) === 0
    );
  }, [listaExamenFisico]);

  const textoActual = useMemo(() => {
    if (itemTextoLibre) {
      return itemTextoLibre.nombreExamenFisico || itemTextoLibre.descripcion || '';
    }
    return typeof content === 'string' ? content : '';
  }, [itemTextoLibre, content]);

  const actualizarTextoLibre = useCallback((nuevoTexto) => {
    const soloCatalogo = listaExamenFisico.filter(
      (item) => Number(item.idExamenFisico ?? item.id) > 0
    );

    const listaActualizada = [...soloCatalogo];

    if (nuevoTexto.trim() !== '') {
      listaActualizada.push({
        idExamenFisico: 0,
        nombreExamenFisico: nuevoTexto
      });
    }

    onContentChange(listaActualizada);
  }, [listaExamenFisico, onContentChange]);

  const textoActualRef = useRef(textoActual);
  useEffect(() => {
    textoActualRef.current = textoActual;
  }, [textoActual]);

  const handleTranscript = useCallback((transcript) => {
    const base = textoActualRef.current || '';
    const nuevoContenido = base.trim() ? `${base.trim()} ${transcript}` : transcript;
    actualizarTextoLibre(nuevoContenido);
  }, [actualizarTextoLibre]);

  const { startListening, stopListening, isListening, error } = useVoiceRecognition(
    handleTranscript,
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
    'hce-panel-examen-fisico__voice-btn',
    isListening ? 'is-listening' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const textareaClassName = [
    'hce-panel-examen-fisico__textarea',
    isListening ? 'is-listening' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className="hce-panel-examen-fisico"
      data-version={version}
      data-variant={variant}
    >
      {/* Cabecera del Panel */}
      <div className="hce-panel-examen-fisico__header">
        <label className="hce-panel-examen-fisico__title">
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
      <div className="hce-panel-examen-fisico__editor-wrapper">
        <textarea
          ref={textareaRef}
          rows={1}
          className={textareaClassName}
          onInput={handleInput}
          value={textoActual}
          onChange={(e) => actualizarTextoLibre(e.target.value)}
        />

        {/* Contador de caracteres */}
        <div className="hce-panel-examen-fisico__counter">
          <Activity size={12} strokeWidth={1.8} />
          <span>{textoActual ? `${textoActual.length}` : '0'}</span>
        </div>
      </div>

      {/* Manejo de Errores de Micrófono */}
      {error && (
        <div className="hce-panel-examen-fisico__error">
          {error}
        </div>
      )}
    </div>
  );
};

export default AtencionMedicaExamenFisicoPanel;