import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import useVoiceRecognition from '../../../hooks/useVoiceRecognition';
import { Mic, MicOff, Plus, Trash2, ChevronDown } from 'lucide-react';
import { AtencionMedicaReservaCitaDestino } from '../AtencionMedicaAlta/AtencionMedicaReservaCitaDestino';

const OPCIONES_DESTINO = [
  { id: '1', label: '📝 Otras indicaciones' },
  { id: '2', label: '📅 Próxima Cita' },
  { id: '3', label: '🏥 Hospitalización' },
  { id: '4', label: '🔗 Referencia (RENAES)' },
  { id: '5', label: '✅ Alta o Cierre de Caso' },
  { id: '6', label: '🩺 Interconsulta' }
];

const AtencionMedicaAltaPanel = ({
  title = '● 6. DESTINO',
  content = [],
  onContentChange,
  idMedicoActual,
  idEspecialidadActual,
  nombreMedicoActual,
  nombreEspecialidadActual,
  onModalMessage,
  idUsuarioPaciente,
  version = 'v1',
  variant = 'default',
}) => {
  const textareaRef = useRef(null);
  const [selectedOpcion, setSelectedOpcion] = useState('1');
  const [isAgendaOpen, setIsAgendaOpen] = useState(false);

  const [textoLibre, setTextoLibre] = useState('');
  const [hospitalizacion, setHospitalizacion] = useState({ servicio: '', cama: '', nota: '' });
  const [referencia, setReferencia] = useState({ renaes: '', motivo: '' });
  const [condicionAlta, setCondicionAlta] = useState('Mejorado');
  const [interconsulta, setInterconsulta] = useState({ especialidad: '' });

  const listaAlta = useMemo(() => (Array.isArray(content) ? content : []), [content]);

  const agregarItemAlArray = useCallback((idAltaVal, textoDescripcion) => {
    if (!textoDescripcion || !textoDescripcion.trim()) return;

    const nuevoElemento = {
      idAlta: Number(idAltaVal),
      descripcionAlta: textoDescripcion.trim()
    };

    onContentChange([...listaAlta, nuevoElemento]);

    setTextoLibre('');
    setHospitalizacion({ servicio: '', cama: '', nota: '' });
    setReferencia({ renaes: '', motivo: '' });
    setInterconsulta({ especialidad: '' });
  }, [listaAlta, onContentChange]);

  const eliminarItemDelArray = useCallback((indexEliminar) => {
    onContentChange(listaAlta.filter((_, idx) => idx !== indexEliminar));
  }, [listaAlta, onContentChange]);

  const textoLibreRef = useRef(textoLibre);
  useEffect(() => {
    textoLibreRef.current = textoLibre;
  }, [textoLibre]);

  const handleTranscript = useCallback((transcript) => {
    const base = textoLibreRef.current || '';
    const actualizado = base.trim() ? `${base.trim()} ${transcript}` : transcript;
    setTextoLibre(actualizado);
  }, []);

  const { startListening, stopListening, isListening } = useVoiceRecognition(
    handleTranscript,
    onModalMessage
  );

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [textoLibre]);

  const handleSelectChange = (e) => {
    const val = e.target.value;
    setSelectedOpcion(val);

    if (val === '2') {
      setIsAgendaOpen(true);
    }
  };

  const handleCitaConfirmada = (citaData) => {
    agregarItemAlArray(citaData.idAlta || 2, citaData.descripcionAlta);
  };

  const voiceButtonClass = [
    'hce-panel-alta__voice-btn',
    isListening ? 'is-listening' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const textareaClass = [
    'hce-panel-alta__textarea',
    isListening ? 'is-listening' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className="hce-panel-alta"
      data-version={version}
      data-variant={variant}
    >
      {/* Cabecera y Select */}
      <div className="hce-panel-alta__header">
        <label className="hce-panel-alta__title">
          {title}
        </label>

        <div className="hce-panel-alta__dest-select-wrap">
          <select
            value={selectedOpcion}
            onChange={handleSelectChange}
            className="hce-panel-alta__dest-select"
          >
            {OPCIONES_DESTINO.map((op) => (
              <option key={op.id} value={op.id}>
                {op.label}
              </option>
            ))}
          </select>
          <ChevronDown size={15} strokeWidth={1.85} className="hce-panel-alta__chevron" />
        </div>
      </div>

      {/* Contenedor según opción seleccionada */}
      <div className="hce-panel-alta__form-box">
        {/* 1: OTRAS INDICACIONES / RECOMENDACIONES */}
        {selectedOpcion === '1' && (
          <div className="hce-panel-alta__stack">
            <div className="hce-panel-alta__sub-header">
              <span className="hce-panel-alta__sub-label">
                Indicaciones Generales
              </span>
              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                className={voiceButtonClass}
              >
                {isListening ? <MicOff size={14} strokeWidth={1.85} /> : <Mic size={14} strokeWidth={1.85} />}
                <span>{isListening ? 'Detener' : 'Dictar'}</span>
              </button>
            </div>
            <textarea
              ref={textareaRef}
              rows={2}
              value={textoLibre}
              onChange={(e) => setTextoLibre(e.target.value)}
              placeholder="Escriba indicaciones generales, reposo o recomendaciones..."
              className={textareaClass}
            />
            <button
              type="button"
              disabled={!textoLibre.trim()}
              onClick={() => agregarItemAlArray(1, 'Otras indicaciones: ' + textoLibre)}
              className="hce-panel-alta__submit-btn"
            >
              <Plus size={15} strokeWidth={2} />
              <span>Agregar Indicación</span>
            </button>
          </div>
        )}

        {/* 2: PRÓXIMA CITA */}
        {selectedOpcion === '2' && (
          <div className="hce-panel-alta__cita-row">
            <span className="hce-panel-alta__cita-text">
              Seleccione una fecha y hora en el calendario de citas.
            </span>
            <button
              type="button"
              onClick={() => setIsAgendaOpen(true)}
              className="hce-panel-alta__submit-btn hce-panel-alta__submit-btn--inline"
            >
              Abrir Agenda
            </button>
          </div>
        )}

        {/* 3: HOSPITALIZACIÓN */}
        {selectedOpcion === '3' && (
          <div className="hce-panel-alta__stack">
            <div className="hce-panel-alta__row-inline">
              <input
                type="text"
                placeholder="Servicio de destino (ej. Pediatría)"
                value={hospitalizacion.servicio}
                onChange={(e) => setHospitalizacion({ ...hospitalizacion, servicio: e.target.value })}
                className="hce-panel-alta__input hce-panel-alta__flex-grow"
              />
              <input
                type="text"
                placeholder="Cama (Opcional)"
                value={hospitalizacion.cama}
                onChange={(e) => setHospitalizacion({ ...hospitalizacion, cama: e.target.value })}
                className="hce-panel-alta__input hce-panel-alta__flex-bed"
              />
            </div>
            <input
              type="text"
              placeholder="Nota de transferencia o motivo de hospitalización..."
              value={hospitalizacion.nota}
              onChange={(e) => setHospitalizacion({ ...hospitalizacion, nota: e.target.value })}
              className="hce-panel-alta__input"
            />
            <button
              type="button"
              disabled={!hospitalizacion.servicio.trim()}
              onClick={() =>
                agregarItemAlArray(
                  3,
                  `Hospitalización en ${hospitalizacion.servicio}${hospitalizacion.cama ? ` (Cama: ${hospitalizacion.cama})` : ''}${hospitalizacion.nota ? ` - Nota: ${hospitalizacion.nota}` : ''}`
                )
              }
              className="hce-panel-alta__submit-btn"
            >
              <Plus size={15} strokeWidth={2} />
              <span>Registrar Hospitalización</span>
            </button>
          </div>
        )}

        {/* 4: REFERENCIA (RENAES) */}
        {selectedOpcion === '4' && (
          <div className="hce-panel-alta__stack">
            <input
              type="text"
              placeholder="Establecimiento de destino (RENAES / Nombre)"
              value={referencia.renaes}
              onChange={(e) => setReferencia({ ...referencia, renaes: e.target.value })}
              className="hce-panel-alta__input"
            />
            <input
              type="text"
              placeholder="Motivo de la referencia"
              value={referencia.motivo}
              onChange={(e) => setReferencia({ ...referencia, motivo: e.target.value })}
              className="hce-panel-alta__input"
            />
            <button
              type="button"
              disabled={!referencia.renaes.trim()}
              onClick={() =>
                agregarItemAlArray(
                  4,
                  `Referencia a: ${referencia.renaes}${referencia.motivo ? ` - Motivo: ${referencia.motivo}` : ''}`
                )
              }
              className="hce-panel-alta__submit-btn"
            >
              <Plus size={15} strokeWidth={2} />
              <span>Registrar Referencia</span>
            </button>
          </div>
        )}

        {/* 5: ALTA O CIERRE DE CASO */}
        {selectedOpcion === '5' && (
          <div className="hce-panel-alta__alta-row">
            <span className="hce-panel-alta__alta-label">Condición al Alta:</span>
            <select
              value={condicionAlta}
              onChange={(e) => setCondicionAlta(e.target.value)}
              className="hce-panel-alta__select hce-panel-alta__select--auto"
            >
              <option value="Curado">Curado</option>
              <option value="Mejorado">Mejorado</option>
              <option value="Inalterado">Inalterado</option>
            </select>
            <button
              type="button"
              onClick={() => agregarItemAlArray(5, `Alta Médica - Condición: ${condicionAlta}`)}
              className="hce-panel-alta__submit-btn hce-panel-alta__submit-btn--inline"
            >
              <Plus size={15} strokeWidth={2} />
              <span>Confirmar Cierre</span>
            </button>
          </div>
        )}

        {/* 6: INTERCONSULTA */}
        {selectedOpcion === '6' && (
          <div className="hce-panel-alta__row-inline">
            <input
              type="text"
              placeholder="Especialidad médica destino..."
              value={interconsulta.especialidad}
              onChange={(e) => setInterconsulta({ ...interconsulta, especialidad: e.target.value })}
              className="hce-panel-alta__input hce-panel-alta__flex-grow"
            />
            <button
              type="button"
              disabled={!interconsulta.especialidad.trim()}
              onClick={() => agregarItemAlArray(6, `Interconsulta a: ${interconsulta.especialidad}`)}
              className="hce-panel-alta__submit-btn hce-panel-alta__submit-btn--inline"
            >
              <Plus size={15} strokeWidth={2} />
              <span>Solicitar</span>
            </button>
          </div>
        )}
      </div>

      {/* Lista de Registros Guardados en PanelAlta */}
      {listaAlta.length > 0 && (
        <div className="hce-panel-alta__records">
          <span className="hce-panel-alta__records-title">
            REGISTROS EN DESTINO ({listaAlta.length}):
          </span>
          {listaAlta.map((item, idx) => {
            const texto = item.descripcionAlta || item.nombreAlta || item.descripcion || '';
            return (
              <div key={idx} className="hce-panel-alta__record-item">
                <span className="hce-panel-alta__record-text">{texto}</span>
                <button
                  type="button"
                  onClick={() => eliminarItemDelArray(idx)}
                  aria-label="Eliminar registro de destino"
                  className="hce-panel-alta__delete-btn"
                >
                  <Trash2 size={15} strokeWidth={1.85} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Reserva de Cita */}
      <AtencionMedicaReservaCitaDestino
        isOpen={isAgendaOpen}
        onClose={() => setIsAgendaOpen(false)}
        idMedico={idMedicoActual}
        idEspecialidad={idEspecialidadActual}
        nombreMedico={nombreMedicoActual}
        nombreEspecialidad={nombreEspecialidadActual}
        onCitaGuardadaEnBackend={handleCitaConfirmada}
        idUsuarioPaciente={idUsuarioPaciente}
      />
    </div>
  );
};

export default AtencionMedicaAltaPanel;