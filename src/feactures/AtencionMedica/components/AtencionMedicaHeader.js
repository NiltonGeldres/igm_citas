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

  const mobileBg = 'linear-gradient(180deg, #e0f2fe 0%, #eff6ff 100%)';

  return (
    <div
      className="fixed-header-wrapper-hce"
      style={{
        padding: isMobile ? '0' : '8px 12px 0 12px',
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >

      {/* Cabecera del Atencion */}
      <div style={{
                   display: 'flex',
                   alignItems: 'center',
                    gap: '8px',
                    minWidth: 0,
                    flex: 1,
                    minHeight:  '60px',
                    paddingTop:  '8px',
                    paddingBottom:  '8px',                    
                  }}
       >
                <button  style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: isMobile ? '34px' : '40px',
                            height: isMobile ? '34px' : '40px',
                            borderRadius: '50%',
                            backgroundColor: isMobile ? 'rgba(2, 132, 199, 0.12)' : '#eff6ff',
                            border: isMobile ? '1px solid rgba(2, 132, 199, 0.25)' : '1px solid #bfdbfe',
                            cursor: 'pointer',
                            flexShrink: 0,
                            padding: 0,
                          }}
                    type="button"
                    onClick={onOpenAgenda}
                    title="Cambiar paciente de la lista"
                >
                <User size={isMobile ? 17 : 20} color="#0284c7" strokeWidth={2.2} />
                </button>
                <h2  style={{
                          margin: 0,
                          fontSize: isMobile ? '14px' : '15px',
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

      {/* Cuerpo del Atencion */}
      <div
        style={{
          backgroundColor: isMobile ? '#eff6ff' : '#ffffff',
          backgroundImage: isMobile ? mobileBg : 'none',
          borderRadius: isMobile ? '0 0 14px 14px' : '12px',
          border: isMobile ? 'none' : '1px solid #e2e8f0',
          borderBottom: isMobile ? '1px solid #bae6fd' : '1px solid #e2e8f0',
          boxShadow: isMobile
            ? '0 2px 8px rgba(2, 132, 199, 0.08)'
            : '0 2px 4px rgba(0,0,0,0.04)',
          overflow: 'hidden',
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        {/* CABECERA PRINCIPAL DEL PACIENTE */}
        <div
          style={{
            padding: isMobile ? '10px 12px 8px' : '12px 16px',
            backgroundColor: isMobile ? 'transparent' : '#ffffff',
          }}
        >
          {patientData?.id ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: isMobile ? '8px' : '6px',
                width: '100%',
                minWidth: 0,
              }}
            >


              {/* Primera línea: Ícono del paciente + Nombre + Nube + Botón HC */}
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
{/*                  
                  <button
                    type="button"
                    onClick={onOpenAgenda}
                    title="Cambiar paciente de la lista"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: isMobile ? '34px' : '40px',
                      height: isMobile ? '34px' : '40px',
                      borderRadius: '50%',
                      backgroundColor: isMobile ? 'rgba(2, 132, 199, 0.12)' : '#eff6ff',
                      border: isMobile ? '1px solid rgba(2, 132, 199, 0.25)' : '1px solid #bfdbfe',
                      cursor: 'pointer',
                      flexShrink: 0,
                      padding: 0,
                    }}
                  >
                    <User size={isMobile ? 17 : 20} color="#0284c7" strokeWidth={2.2} />
                  </button>
          */}                  

                  <h2
                    style={{
                      margin: 0,
                      fontSize: isMobile ? '14px' : '15px',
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
                    padding: isMobile ? '5px 9px' : '7px 14px',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    boxShadow: '0 1px 3px rgba(2, 132, 199, 0.25)',
                  }}
                >
                  <FileText size={13} />
                  <span>{isMobile ? 'HC' : 'Historia Clínica'}</span>
                </button>
               
              </div>

              {/* Segunda sección: Datos de lado a lado (dato arriba / subtítulo en negrita y gris abajo) */}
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      backgroundColor: '#f1f5f9',
                      color: '#334155',
                      padding: '2px 7px',
                      borderRadius: '4px',
                      fontSize: '11.5px',
                      fontWeight: '500',
                    }}
                  >
                    <strong>Nro Atención:</strong> {nroAtencion}
                  </span>
                  <span
                    style={{
                      backgroundColor: '#f1f5f9',
                      color: '#334155',
                      padding: '2px 7px',
                      borderRadius: '4px',
                      fontSize: '11.5px',
                      fontWeight: '500',
                    }}
                  >
                    <strong>Sexo:</strong>{' '}
                    {patientData.sexo ? formatCapitalize(patientData.sexo) : 'Femenino'}
                  </span>
                  <span
                    style={{
                      backgroundColor: '#f1f5f9',
                      color: '#334155',
                      padding: '2px 7px',
                      borderRadius: '4px',
                      fontSize: '11.5px',
                      fontWeight: '500',
                    }}
                  >
                    <strong>Edad:</strong> {patientData.edad || '—'}
                  </span>
                  <span
                    onClick={onOpenHistoriaClinica}
                    style={{
                      backgroundColor: '#eff6ff',
                      color: '#1d4ed8',
                      padding: '2px 7px',
                      borderRadius: '4px',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      border: '1px solid #dbeafe',
                      cursor: 'pointer',
                    }}
                  >
                    HC: {patientData.hc || 'Sin HC'}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ margin: 0, fontSize: '14px', color: '#64748b', fontWeight: '500' }}>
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