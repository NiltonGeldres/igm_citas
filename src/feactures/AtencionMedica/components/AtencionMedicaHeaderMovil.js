import React from 'react';
import { User, RefreshCw, Cloud, Calendar, FileText } from 'lucide-react';
import { formatCapitalize } from '../utils/textFormatter';

function formatSexoCorto(sexo) {
  if (!sexo) return '—';
  const limpio = String(sexo).trim().toLowerCase();
  if (limpio.startsWith('m')) return 'M';
  if (limpio.startsWith('f')) return 'F';
  return sexo.slice(0, 3).toUpperCase();
}

function formatEdadCorta(edad) {
  if (edad === undefined || edad === null || edad === '') return '—';
  return String(edad).replace(/\s*(años|año|a)$/i, '').trim() || '—';
}

function AtencionMedicaHeaderMovil({
  patientData,
  estadoGuardado,
  onOpenAgenda,
  onOpenHistoriaClinica,
  version = 'v1',
  variant = 'default',
}) {
  const nroAtencion = patientData?.idAtencion || patientData?.idCita || '—';
  const hcTexto = patientData?.hc || '—';
  const sexoCorto = formatSexoCorto(patientData?.sexo);
  const edadCorta = formatEdadCorta(patientData?.edad);

  const metricasMovil = [
    { key: 'nro', valor: nroAtencion, subtitulo: 'Atencion' },
    { key: 'hc', valor: hcTexto, subtitulo: 'HC' },
    { key: 'sexo', valor: sexoCorto, subtitulo: 'SEXO' },
    { key: 'edad', valor: edadCorta, subtitulo: 'EDAD' },
  ];

  const mobileBg = 'linear-gradient(180deg, #e0f2fe 0%, #eff6ff 100%)';

  return (
    <div
      className="fixed-header-wrapper-hce hce-header-mobile-shell"
      data-version={version}
      data-variant={variant}
      style={{
        padding: '0',
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      {/* Cabecera superior del módulo */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: 0,
          flex: 1,
          minHeight: '60px',
          paddingTop: '8px',
          paddingBottom: '8px',
        }}
      >
        <button
          type="button"
          onClick={onOpenAgenda}
          title="Cambiar paciente de la lista"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            backgroundColor: 'rgba(2, 132, 199, 0.12)',
            border: '1px solid rgba(2, 132, 199, 0.25)',
            cursor: 'pointer',
            flexShrink: 0,
            padding: 0,
          }}
        >
          <User size={17} color="#0284c7" strokeWidth={2.2} />
        </button>

        <h2
          style={{
            margin: 0,
            fontSize: '18px',
            color: '#0f172a',
            fontWeight: '700',
            lineHeight: '1.2',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            minWidth: 0,
          }}
        >
          {formatCapitalize('Gestion de Atenciones')}
        </h2>
      </div>

      {/* Tarjeta del paciente en móvil */}
      <div
        style={{
          backgroundColor: '#eff6ff',
          backgroundImage: mobileBg,
          borderRadius: '0 0 14px 14px',
          border: 'none',
          borderBottom: '1px solid #bae6fd',
          boxShadow: '0 2px 8px rgba(2, 132, 199, 0.08)',
          overflow: 'hidden',
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        <div style={{ 
              padding: '10px 12px 8px', 
              backgroundColor: 'transparent' 
            }}>
          {patientData?.id ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                width: '100%',
                minWidth: 0,
              }}
            >
              {/* Historia Clinica+ Botón HC */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  width: '100%',
                  minWidth: 0,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    minWidth: 0,
                    flex: 1,
                  }}
                >
                  <h2
                    style={{
                      margin: 0,
                      fontSize: '17px',
                      color: '#0f172a',
                      fontWeight: '700',
                      lineHeight: '1.2',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      minWidth: 0,
                    }}
                    title={patientData.name || patientData.nombre}
                  >
                    {formatCapitalize(patientData.name || patientData.nombre || '')}
                  </h2>

                  <div
                    className={`status-cloud-indicator sync-${estadoGuardado}`}
                    style={{
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: 'transparent',
                      padding: '2px',
                      marginLeft: '0',
                    }}
                  >
                    {estadoGuardado === 'saving' && (
                      <RefreshCw size={13} className="spinner-sync" color="#0284c7" />
                    )}
                    {estadoGuardado === 'saved' && <Cloud size={13} color="#16a34a" />}
                    {estadoGuardado === 'idle' && <Cloud size={13} color="#64748b" />}
                    {estadoGuardado === 'error' && <Cloud size={13} color="#dc2626" />}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenHistoriaClinica}
                  title="Abrir Historia Clínica"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    flexShrink: 0,
                    backgroundColor: '#0284c7',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '7px',
                    padding: '5px 9px',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    boxShadow: '0 1px 3px rgba(2, 132, 199, 0.25)',
                  }}
                >
                  <FileText size={13} />
                  <span>HC</span>
                </button>
              </div>

              {/* 4 Métricas */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  alignItems: 'center',
                  width: '100%',
                  paddingTop: '4px',
                  borderTop: '1px solid rgba(2, 132, 199, 0.14)',
                  backgroundColor: 'transparent',
                }}
              >
                {metricasMovil.map((item, idx) => (
                  <div
                    key={item.key}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '2px',
                      minWidth: 0,
                      padding: '2px 4px',
                      borderRight:
                        idx < metricasMovil.length - 1
                          ? '1px solid rgba(100, 116, 139, 0.22)'
                          : 'none',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '14.5px',
                        fontWeight: '700',
                        lineHeight: '1.15',
                        whiteSpace: 'nowrap',
                        color: '#64748b',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: '100%',
                      }}
                      title={String(item.valor)}
                    >
                      {item.valor}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: '700',
                        lineHeight: '1.1',
                        letterSpacing: '0.4px',
                        color: '#0f172a',
                        textTransform: 'uppercase',
                      }}
                    >
                      {item.subtitulo}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontSize: '14px',
                  color: '#64748b',
                  fontWeight: '500',
                }}
              >
                Ningún paciente seleccionado
              </h2>
              <button
                type="button"
                onClick={onOpenAgenda}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  backgroundColor: '#0284c7',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                <Calendar size={15} />
                Lista de Citas
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AtencionMedicaHeaderMovil;