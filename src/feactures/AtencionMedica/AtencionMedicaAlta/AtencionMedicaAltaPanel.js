import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import Styles from '../../../Styles';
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
  idUsuarioPaciente
}) => {
  const textareaRef = useRef(null);
  const [selectedOpcion, setSelectedOpcion] = useState('1');
  const [isAgendaOpen, setIsAgendaOpen] = useState(false);

  // Estados temporales de entrada
  const [textoLibre, setTextoLibre] = useState('');
  const [hospitalizacion, setHospitalizacion] = useState({ servicio: '', cama: '', nota: '' });
  const [referencia, setReferencia] = useState({ renaes: '', motivo: '' });
  const [condicionAlta, setCondicionAlta] = useState('Mejorado');
  const [interconsulta, setInterconsulta] = useState({ especialidad: '' });

  const listaAlta = useMemo(() => Array.isArray(content) ? content : [], [content]);

  // Insertar en el arreglo (Contrato estricto con el backend: idAlta y descripcionAlta)
  const agregarItemAlArray = useCallback((idAltaVal, textoDescripcion) => {
    if (!textoDescripcion || !textoDescripcion.trim()) return;

    const nuevoElemento = {
      idAlta: Number(idAltaVal),
      descripcionAlta: textoDescripcion.trim()
    };

    onContentChange([...listaAlta, nuevoElemento]);

    // Resetear estados
    setTextoLibre('');
    setHospitalizacion({ servicio: '', cama: '', nota: '' });
    setReferencia({ renaes: '', motivo: '' });
    setInterconsulta({ especialidad: '' });
  }, [listaAlta, onContentChange]);

  const eliminarItemDelArray = useCallback((indexEliminar) => {
    onContentChange(listaAlta.filter((_, idx) => idx !== indexEliminar));
  }, [listaAlta, onContentChange]);

  const { startListening, stopListening, isListening } = useVoiceRecognition(
    (transcript) => setTextoLibre(prev => prev ? `${prev.trim()} ${transcript}` : transcript),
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

  // Recibir la cita confirmada desde la Modal
  const handleCitaConfirmada = (citaData) => {
    agregarItemAlArray(citaData.idAlta || 2, citaData.descripcionAlta);
  };

  return (
    <div style={Styles.medicalSection}>
      {/* Cabecera y Select */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          marginBottom: '10px'
        }}
      >
        <label
          style={{
            fontSize: '15px',
            fontWeight: '700',
            color: '#1e293b',
            lineHeight: '1.35'
          }}
        >
          {title}
        </label>

        <div style={{ position: 'relative', minWidth: '220px', flex: '1 1 220px', maxWidth: '340px' }}>
          <select
            value={selectedOpcion}
            onChange={handleSelectChange}
            style={{
              width: '100%',
              minHeight: '38px',
              padding: '6px 32px 6px 10px',
              fontSize: '15px',
              fontWeight: '600',
              color: '#0f172a',
              backgroundColor: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              outline: 'none',
              cursor: 'pointer',
              appearance: 'none',
              boxSizing: 'border-box'
            }}
          >
            {OPCIONES_DESTINO.map((op) => (
              <option key={op.id} value={op.id} style={{ backgroundColor: '#ffffff', color: '#0f172a' }}>
                {op.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={15}
            strokeWidth={1.85}
            color="#475569"
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none'
            }}
          />
        </div>
      </div>

      {/* Contenedor según opción seleccionada */}
      <div
        style={{
          backgroundColor: '#f8fafc',
          padding: '12px',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          marginBottom: '12px',
          boxSizing: 'border-box'
        }}
      >
        {/* 1: OTRAS INDICACIONES / RECOMENDACIONES */}
        {selectedOpcion === '1' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: '600', color: '#334155', lineHeight: '1.35' }}>
                Indicaciones / Recomendaciones Generales
              </span>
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
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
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
              style={{
                width: '100%',
                minHeight: '56px',
                padding: '10px 12px',
                borderRadius: '8px',
                border: isListening ? '1.5px solid #dc2626' : '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                color: '#0f172a',
                fontSize: '15px',
                lineHeight: '1.45',
                outline: 'none',
                resize: 'none',
                fontFamily: 'inherit',
                boxSizing: 'border-box'
              }}
            />
            <button
              type="button"
              disabled={!textoLibre.trim()}
              onClick={() => agregarItemAlArray(1, 'Otras indicaciones: ' + textoLibre)}
              style={btnAgregarStyle(!textoLibre.trim())}
            >
              <Plus size={15} strokeWidth={2} />
              <span>Agregar Indicación</span>
            </button>
          </div>
        )}

        {/* 2: PRÓXIMA CITA */}
        {selectedOpcion === '2' && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '15px', color: '#0f172a', fontWeight: '500', lineHeight: '1.4' }}>
              Seleccione una fecha y hora en el calendario de citas.
            </span>
            <button
              type="button"
              onClick={() => setIsAgendaOpen(true)}
              style={{ ...btnAgregarStyle(false), width: 'auto' }}
            >
              Abrir Agenda
            </button>
          </div>
        )}

        {/* 3: HOSPITALIZACIÓN */}
        {selectedOpcion === '3' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="text"
                placeholder="Servicio de destino (ej. Pediatría)"
                value={hospitalizacion.servicio}
                onChange={(e) => setHospitalizacion({ ...hospitalizacion, servicio: e.target.value })}
                style={{ ...inputStyle, flex: '1 1 180px' }}
              />
              <input
                type="text"
                placeholder="Cama (Opcional)"
                value={hospitalizacion.cama}
                onChange={(e) => setHospitalizacion({ ...hospitalizacion, cama: e.target.value })}
                style={{ ...inputStyle, flex: '1 1 120px' }}
              />
            </div>
            <input
              type="text"
              placeholder="Nota de transferencia o motivo de hospitalización..."
              value={hospitalizacion.nota}
              onChange={(e) => setHospitalizacion({ ...hospitalizacion, nota: e.target.value })}
              style={inputStyle}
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
              style={btnAgregarStyle(!hospitalizacion.servicio.trim())}
            >
              <Plus size={15} strokeWidth={2} />
              <span>Registrar Hospitalización</span>
            </button>
          </div>
        )}

        {/* 4: REFERENCIA (RENAES) */}
        {selectedOpcion === '4' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <input
              type="text"
              placeholder="Establecimiento de destino (RENAES / Nombre)"
              value={referencia.renaes}
              onChange={(e) => setReferencia({ ...referencia, renaes: e.target.value })}
              style={inputStyle}
            />
            <input
              type="text"
              placeholder="Motivo de la referencia"
              value={referencia.motivo}
              onChange={(e) => setReferencia({ ...referencia, motivo: e.target.value })}
              style={inputStyle}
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
              style={btnAgregarStyle(!referencia.renaes.trim())}
            >
              <Plus size={15} strokeWidth={2} />
              <span>Registrar Referencia</span>
            </button>
          </div>
        )}

        {/* 5: ALTA O CIERRE DE CASO */}
        {selectedOpcion === '5' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '15px', fontWeight: '600', color: '#334155' }}>Condición al Alta:</span>
            <select
              value={condicionAlta}
              onChange={(e) => setCondicionAlta(e.target.value)}
              style={{ ...inputStyle, width: 'auto', minWidth: '150px' }}
            >
              <option value="Curado">Curado</option>
              <option value="Mejorado">Mejorado</option>
              <option value="Inalterado">Inalterado</option>
            </select>
            <button
              type="button"
              onClick={() => agregarItemAlArray(5, `Alta Médica - Condición: ${condicionAlta}`)}
              style={{ ...btnAgregarStyle(false), width: 'auto' }}
            >
              <Plus size={15} strokeWidth={2} />
              <span>Confirmar Cierre</span>
            </button>
          </div>
        )}

        {/* 6: INTERCONSULTA */}
        {selectedOpcion === '6' && (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Especialidad médica destino..."
              value={interconsulta.especialidad}
              onChange={(e) => setInterconsulta({ ...interconsulta, especialidad: e.target.value })}
              style={{ ...inputStyle, flex: '1 1 180px' }}
            />
            <button
              type="button"
              disabled={!interconsulta.especialidad.trim()}
              onClick={() => agregarItemAlArray(6, `Interconsulta a: ${interconsulta.especialidad}`)}
              style={{ ...btnAgregarStyle(!interconsulta.especialidad.trim()), width: 'auto' }}
            >
              <Plus size={15} strokeWidth={2} />
              <span>Solicitar</span>
            </button>
          </div>
        )}
      </div>

      {/* Lista de Registros Guardados en PanelAlta */}
      {listaAlta.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span
            style={{
              fontSize: '13px',
              fontWeight: '700',
              color: '#475569',
              fontVariantNumeric: 'tabular-nums'
            }}
          >
            REGISTROS EN DESTINO ({listaAlta.length}):
          </span>
          {listaAlta.map((item, idx) => {
            const texto = item.descripcionAlta || item.nombreAlta || item.descripcion || '';
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  fontSize: '15px',
                  lineHeight: '1.45',
                  color: '#0f172a'
                }}
              >
                <span style={{ flex: 1, minWidth: 0, wordBreak: 'break-word' }}>{texto}</span>
                <button
                  type="button"
                  onClick={() => eliminarItemDelArray(idx)}
                  aria-label="Eliminar registro de destino"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: '4px',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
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

const inputStyle = {
  width: '100%',
  minHeight: '38px',
  padding: '8px 10px',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  backgroundColor: '#ffffff',
  color: '#0f172a',
  fontSize: '15px',
  lineHeight: '1.45',
  outline: 'none',
  fontFamily: 'inherit',
  boxSizing: 'border-box'
};

const btnAgregarStyle = (disabled) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  minHeight: '36px',
  backgroundColor: disabled ? '#cbd5e1' : '#0284c7',
  color: '#ffffff',
  border: 'none',
  borderRadius: '8px',
  padding: '6px 12px',
  fontSize: '13px',
  fontWeight: '600',
  cursor: disabled ? 'not-allowed' : 'pointer',
  boxSizing: 'border-box'
});

export default AtencionMedicaAltaPanel;