import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * Hook personalizado para manejar la lógica del reconocimiento de voz.
 * Evita reinicios del efecto al cambiar el texto y soporta dictado continuo.
 */
const useVoiceRecognition = (onResultCallback, onModalMessage, options = {}) => {
  const { lang = 'es-PE', continuous = true } = options;

  const recognitionRef = useRef(null);
  const onResultRef = useRef(onResultCallback);
  const onModalMessageRef = useRef(onModalMessage);
  const shouldListenRef = useRef(false);
  const restartTimeoutRef = useRef(null);

  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    onResultRef.current = onResultCallback;
  }, [onResultCallback]);

  useEffect(() => {
    onModalMessageRef.current = onModalMessage;
  }, [onModalMessage]);

  const clearRestartTimer = useCallback(() => {
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      const msg = "El reconocimiento de voz no es soportado por este navegador.";
      setError(msg);
      if (onModalMessageRef.current) {
        onModalMessageRef.current(
          "El reconocimiento de voz no es soportado por este navegador. Por favor, usa un navegador compatible como Chrome."
        );
      }
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = continuous;
    recognition.interimResults = false;
    recognition.lang = lang;

    recognition.onstart = () => {
      clearRestartTimer();
      setIsListening(true);
      setError('');
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) {
          transcript += event.results[i][0].transcript;
        }
      }
      const limpio = transcript.trim();
      if (limpio && onResultRef.current) {
        onResultRef.current(limpio);
      }
    };

    recognition.onerror = (event) => {
      const errCode = event?.error || 'unknown';

      // En dictado continuo, 'no-speech' ocurre cuando hay silencio momentáneo
      if (errCode === 'no-speech' && shouldListenRef.current && continuous) {
        return;
      }

      if (errCode === 'aborted' && !shouldListenRef.current) {
        return;
      }

      const friendlyMessage =
        errCode === 'not-allowed' || errCode === 'service-not-allowed'
          ? "Permiso de micrófono denegado. Habilita el micrófono en el navegador y en el dispositivo."
          : errCode === 'audio-capture'
          ? "No se detectó un micrófono disponible en el dispositivo."
          : `Error de reconocimiento de voz: ${errCode}.`;

      shouldListenRef.current = false;
      clearRestartTimer();
      setIsListening(false);
      setError(friendlyMessage);

      if (onModalMessageRef.current) {
        onModalMessageRef.current(friendlyMessage);
      }
    };

    recognition.onend = () => {
      setIsListening(false);

      // Si el usuario no detuvo manualmente y estamos en modo continuo, reintentar escucha
      if (shouldListenRef.current && continuous) {
        clearRestartTimer();
        restartTimeoutRef.current = setTimeout(() => {
          if (!shouldListenRef.current || !recognitionRef.current) return;
          try {
            recognitionRef.current.start();
          } catch (e) {
            shouldListenRef.current = false;
            setIsListening(false);
          }
        }, 250);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      shouldListenRef.current = false;
      clearRestartTimer();
      try {
        recognition.stop();
      } catch (e) {
        // Ignorar si ya estaba detenido
      }
      recognitionRef.current = null;
    };
  }, [continuous, lang, clearRestartTimer]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) {
      const msg = "El reconocimiento de voz no está disponible en este navegador.";
      setError(msg);
      if (onModalMessageRef.current) {
        onModalMessageRef.current(msg);
      }
      return;
    }

    clearRestartTimer();
    setError('');
    shouldListenRef.current = true;

    try {
      recognitionRef.current.start();
    } catch (e) {
      // Si ya estaba iniciado en el navegador, no romper el flujo
      if (e?.name !== 'InvalidStateError') {
        shouldListenRef.current = false;
        setIsListening(false);
        const msg =
          "Error al iniciar el reconocimiento de voz. Asegúrate de que el micrófono está disponible y los permisos concedidos.";
        setError(msg);
        if (onModalMessageRef.current) {
          onModalMessageRef.current(msg);
        }
      }
    }
  }, [clearRestartTimer]);

  const stopListening = useCallback(() => {
    shouldListenRef.current = false;
    clearRestartTimer();
    setIsListening(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignorar si ya estaba detenido
      }
    }
  }, [clearRestartTimer]);

  return { startListening, stopListening, isListening, error };
};

export default useVoiceRecognition;