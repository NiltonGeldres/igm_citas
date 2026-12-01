import React, { useMemo, useCallback, useRef, useEffect } from 'react';
import useVoiceRecognition from '../../../hooks/useVoiceRecognition';
import { Mic, MicOff, FileText } from 'lucide-react';

/**
 * Componente para la gestión de Antecedentes (Texto libre adaptado a estructura de lista con ID 0).
 */
const AtencionMedicaAntecedentesPanel = ({
  content = [],
  onContentChange,
  onModalMessage,
  version = 'v1',
  variant = 'default',
}) => {
  const title = 'Antecedentes';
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
      return itemTextoLibre.nombreAntecedente || itemTextoLibre.descripcion || '';
    }
    return typeof content === 'string' ? content : '';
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
    'hce-panel-antecedentes__voice-btn',
    isListening ? 'is-listening' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const textareaClassName = [
    'hce-panel-antecedentes__textarea',
    isListening ? 'is-listening' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className="hce-panel-antecedentes"
      data-version={version}
      data-variant={variant}
    >
      {/* Cabecera del Panel */}
      <div className="hce-panel-antecedentes__header">
        <label className="hce-panel-antecedentes__title">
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
      <div className="hce-panel-antecedentes__editor-wrapper">
        <textarea
          ref={textareaRef}
          rows={1}
          className={textareaClassName}
          onInput={handleInput}
          value={textoActual}
          onChange={(e) => actualizarTextoLibre(e.target.value)}
        />

        {/* Contador de caracteres */}
        <div className="hce-panel-antecedentes__counter">
          <FileText size={12} strokeWidth={1.8} />
          <span>{textoActual ? `${textoActual.length}` : '0'}</span>
        </div>
      </div>

      {/* Manejo de Errores de Micrófono */}
      {error && (
        <div className="hce-panel-antecedentes__error">
          {error}
        </div>
      )}
    </div>
  );
};

export default AtencionMedicaAntecedentesPanel;