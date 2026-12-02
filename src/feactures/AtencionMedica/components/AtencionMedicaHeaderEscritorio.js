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

function AtencionMedicaHeaderEscritorio({
  patientData,
  estadoGuardado,
  onOpenAgenda,
  onOpenHistoriaClinica,
  version = 'v1',
  variant = 'default',
}) {
  const nroAtencion = patientData?.idAtencion || patientData?.idCita || '—';
  const sexoCorto = formatSexoCorto(patientData?.sexo);
  const edadCorta = formatEdadCorta(patientData?.edad);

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

  return (
    <div
      className="fixed-header-wrapper-hce hce-header-desktop-shell"
      data-version={version}
      data-variant={variant}
    >
      {/* Cabecera superior de módulo */}
      <div className="hce-header-top-bar">
        <button
          type="button"
          className="hce-header-agenda-btn"
          onClick={onOpenAgenda}
          title="Cambiar paciente de la lista"
        >
          <User size={20} color="#0284c7" strokeWidth={2.2} />
        </button>
        <h2 className="hce-header-module-title">
          {formatCapitalize('Gestion de Atenciones')}
        </h2>
      </div>

      {/* Tarjeta principal de escritorio */}
      <div className="hce-header-card">
        <div className="hce-header-patient-box">
          {patientData?.id ? (
            <div className="hce-header-patient-stack">
              <div className="hce-header-patient-top">
                <div className="hce-header-patient-identity">
                  <h2
                    className="hce-header-patient-name"
                    title={patientData.name || patientData.nombre}
                  >
                    {formatCapitalize(patientData.name || patientData.nombre || '')}
                  </h2>

                  <div className={`status-cloud-indicator sync-${estadoGuardado}`}>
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
                  className="hce-header-hc-btn"
                >
                  <FileText size={13} />
                  <span>Historia Clínica</span>
                </button>
              </div>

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
            </div>
          ) : (
            <div className="hce-header-empty-state">
              <h2 className="hce-header-empty-title">
                Ningún paciente seleccionado
              </h2>
              <button
                type="button"
                onClick={onOpenAgenda}
                className="hce-header-empty-btn"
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

export default AtencionMedicaHeaderEscritorio;