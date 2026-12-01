import React, { useState, useEffect } from 'react';
import { User, RefreshCw, Cloud, Calendar, FileText } from 'lucide-react';
import { formatCapitalize } from '../utils/textFormatter';
import TabNavigation from './TabNavigation';

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return isMobile;
}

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

function AtencionMedicaHeader({
  patientData,
  estadoGuardado,
  onOpenAgenda,
  onOpenHistoriaClinica,
  activeTab,
  setActiveTab,
  version = 'v1',
  variant = 'default',
}) {
  const isMobile = useIsMobile();

  const nroAtencion = patientData?.idAtencion || patientData?.idCita || '—';
  const hcTexto = patientData?.hc || '—';
  const sexoCorto = formatSexoCorto(patientData?.sexo);
  const edadCorta = formatEdadCorta(patientData?.edad);

  const metricasMovil = [
    {
      key: 'nro',
      valor: nroAtencion,
      subtitulo: 'Atencion',
      highlight: false,
      onClick: undefined,
    },
    {
      key: 'hc',
      valor: hcTexto,
      subtitulo: 'HC',
      highlight: false,
      onClick: undefined,
    },
    {
      key: 'sexo',
      valor: sexoCorto,
      subtitulo: 'SEXO',
      highlight: false,
      onClick: undefined,
    },
    {
      key: 'edad',
      valor: edadCorta,
      subtitulo: 'EDAD',
      highlight: false,
      onClick: undefined,
    },
  ];

  const metricasEscritorio = [
    {
      key: 'nro',
      valor: nroAtencion,
      subtitulo: 'ATENCION',
      isHc: false,
      onClick: undefined,
    },
    {
      key: 'hc',
      valor: patientData?.hc || 'Sin HC',
      subtitulo: 'HC',
      isHc: true,
      onClick: onOpenHistoriaClinica,
    },
    {
      key: 'sexo',
      valor: sexoCorto,
      subtitulo: 'SEXO',
      isHc: false,
      onClick: undefined,
    },
    {
      key: 'edad',
      valor: edadCorta,
      subtitulo: 'EDAD',
      isHc: false,
      onClick: undefined,
    },
  ];

  const mobileBg = 'linear-gradient(180deg, #e0f2fe 0%, #eff6ff 100%)';

  return (
    <div
      className={`fixed-header-wrapper-hce ${!isMobile ? 'hce-header-desktop-shell' : ''}`}
      data-version={!isMobile ? version : undefined}
      data-variant={!isMobile ? variant : undefined}
      style={{
        padding: isMobile ? '0' : undefined,
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      {/* Cabecera del Atencion */}
      <div
        className={!isMobile ? 'hce-header-top-bar' : undefined}
        style={
          isMobile
            ? {
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                minWidth: 0,
                flex: 1,
                minHeight: '60px',
                paddingTop: '8px',
                paddingBottom: '8px',
              }
            : undefined
        }
      >
        <button
          className={!isMobile ? 'hce-header-agenda-btn' : undefined}
          style={
            isMobile
              ? {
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
                }
              : undefined
          }
          type="button"
          onClick={onOpenAgenda}
          title="Cambiar paciente de la lista"
        >
          <User size={isMobile ? 17 : 20} color="#0284c7" strokeWidth={2.2} />
        </button>
        <h2
          className={!isMobile ? 'hce-header-module-title' : undefined}
          style={
            isMobile
              ? {
                  margin: 0,
                  fontSize: '14px',
                  color: '#0f172a',
                  fontWeight: '700',
                  lineHeight: '1.2',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  minWidth: 0,
                }
              : undefined
          }
        >
          {formatCapitalize('Gestion de Atenciones')}
        </h2>
      </div>

      {/* Cuerpo del Atencion */}
      <div
        className={!isMobile ? 'hce-header-card' : undefined}
        style={
          isMobile
            ? {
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
              }
            : undefined
        }
      >
        {/* CABECERA PRINCIPAL DEL PACIENTE */}
        <div
          className={!isMobile ? 'hce-header-patient-box' : undefined}
          style={
            isMobile
              ? {
                  padding: '10px 12px 8px',
                  backgroundColor: 'transparent',
                }
              : undefined
          }
        >
          {patientData?.id ? (
            <div
              className={!isMobile ? 'hce-header-patient-stack' : undefined}
              style={
                isMobile
                  ? {
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      width: '100%',
                      minWidth: 0,
                    }
                  : undefined
              }
            >
              {/* Primera línea: Nombre + Nube + Botón HC */}
              <div
                className={!isMobile ? 'hce-header-patient-top' : undefined}
                style={
                  isMobile
                    ? {
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        width: '100%',
                        minWidth: 0,
                      }
                    : undefined
                }
              >
                <div
                  className={!isMobile ? 'hce-header-patient-identity' : undefined}
                  style={
                    isMobile
                      ? {
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          minWidth: 0,
                          flex: 1,
                        }
                      : undefined
                  }
                >
                  <h2
                    className={!isMobile ? 'hce-header-patient-name' : undefined}
                    style={
                      isMobile
                        ? {
                            margin: 0,
                            fontSize: '14px',
                            color: '#0f172a',
                            fontWeight: '700',
                            lineHeight: '1.2',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            minWidth: 0,
                          }
                        : undefined
                    }
                    title={patientData.name || patientData.nombre}
                  >
                    {formatCapitalize(patientData.name || patientData.nombre || '')}
                  </h2>

                  {/* Cloud Sync State */}
                  <div
                    className={`status-cloud-indicator sync-${estadoGuardado}`}
                    style={{
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: isMobile ? 'transparent' : undefined,
                      padding: isMobile ? '2px' : undefined,
                      marginLeft: isMobile ? '0' : undefined,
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

                {/* Botón HC */}
                <button
                  type="button"
                  onClick={onOpenHistoriaClinica}
                  title="Abrir Historia Clínica"
                  className={!isMobile ? 'hce-header-hc-btn' : undefined}
                  style={
                    isMobile
                      ? {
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
                        }
                      : undefined
                  }
                >
                  <FileText size={13} />
                  <span>{isMobile ? 'HC' : 'Historia Clínica'}</span>
                </button>
              </div>

              {/* Segunda sección */}
              {isMobile ? (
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
                      onClick={item.onClick}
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
                        cursor: item.onClick ? 'pointer' : 'default',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '12.5px',
                          fontWeight: '700',
                          lineHeight: '1.15',
                          color: item.highlight ? '#0369a1' : '#0f172a',
                          whiteSpace: 'nowrap',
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
                          fontSize: '9px',
                          fontWeight: '700',
                          lineHeight: '1.1',
                          letterSpacing: '0.4px',
                          color: '#64748b',
                          textTransform: 'uppercase',
                        }}
                      >
                        {item.subtitulo}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="hce-header-metrics-grid">
                  {metricasEscritorio.map((item) => {
                    const cellClass = [
                      'hce-header-metric-cell',
                      item.onClick ? 'hce-header-metric-cell--clickable' : '',
                    ]
                      .filter(Boolean)
                      .join(' ');

                    const valueClass = [
                      'hce-header-metric-value',
                      item.isHc ? 'hce-header-metric-value--hc' : '',
                    ]
                      .filter(Boolean)
                      .join(' ');

                    return (
                      <div
                        key={item.key}
                        onClick={item.onClick}
                        className={cellClass}
                      >
                        <span className={valueClass} title={String(item.valor)}>
                          {item.valor}
                        </span>
                        <span className="hce-header-metric-label">
                          {item.subtitulo}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className={!isMobile ? 'hce-header-empty-state' : undefined} style={isMobile ? { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } : undefined}>
              <h2 className={!isMobile ? 'hce-header-empty-title' : undefined} style={isMobile ? { margin: 0, fontSize: '14px', color: '#64748b', fontWeight: '500' } : undefined}>
                Ningún paciente seleccionado
              </h2>
              <button
                type="button"
                onClick={onOpenAgenda}
                className={!isMobile ? 'hce-header-empty-btn' : undefined}
                style={
                  isMobile
                    ? {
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
                      }
                    : undefined
                }
              >
                <Calendar size={15} />
                Lista de Citas
              </button>
            </div>
          )}
        </div>

        {/* NAVEGACIÓN EN MÓVIL */}
        {isMobile && (
          <div style={{ backgroundColor: 'transparent' }}>
            <div style={{ borderTop: '1px solid rgba(2, 132, 199, 0.14)' }} />
            <TabNavigation
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              isDisabled={!patientData?.id}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default AtencionMedicaHeader;