import React from 'react';
import { Target, AlertTriangle, CheckCircle, Flame, Droplets, Layers, ChevronDown } from 'lucide-react';

export default function KPICards({ kpis }) {
    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2rem'
        }}>
            {/* 1. Kilos Totales y Producto */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500 }}>Total Explosivo</p>
                        <h3 style={{ fontSize: '1.75rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                            {kpis.totalKilosExplosivo.toLocaleString('es-ES', { maximumFractionDigits: 0 })} kg
                        </h3>
                    </div>
                    <div style={{ padding: '0.75rem', backgroundColor: 'var(--brand-primary)', borderRadius: 'var(--radius-lg)', color: 'white' }}>
                        <Flame size={24} />
                    </div>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Producto ppal: <b>{kpis.productoPrincipal}</b>
                </div>
            </div>

            {/* 2. Total Pozos y Estado */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500 }}>Pozos Cargados</p>
                        <h3 style={{ fontSize: '1.75rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                            {kpis.totalPozos}
                        </h3>
                    </div>
                    <div style={{ padding: '0.75rem', backgroundColor: 'var(--status-success-bg)', borderRadius: 'var(--radius-lg)', color: 'var(--status-success)' }}>
                        <Target size={24} />
                    </div>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', gap: '0.5rem' }}>
                    <span style={{ color: 'var(--status-success)', fontWeight: 600 }}>{kpis.statsStatus.correctos} ✔</span>
                    <span style={{ color: 'var(--status-warning)', fontWeight: 600 }}>{kpis.statsStatus.advertencias} ⚠</span>
                    <span style={{ color: 'var(--status-critical)', fontWeight: 600 }}>{kpis.statsStatus.criticos} ✖</span>
                </div>
            </div>

            {/* 3. Desviación Promedio */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500 }}>Desviación Promedio</p>
                        <h3 style={{ fontSize: '1.75rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                            {kpis.promedioDesviacion.toFixed(1)}%
                        </h3>
                    </div>
                    <div style={{ padding: '0.75rem', backgroundColor: 'var(--status-warning-bg)', borderRadius: 'var(--radius-lg)', color: 'var(--status-warning)' }}>
                        <AlertTriangle size={24} />
                    </div>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--status-critical)' }}>
                    <b>{kpis.pozosFueraTolerancia}</b> pozos fuera de tolerancia
                </div>
            </div>

            {/* 4. Extremos (Mayor y menor carga) */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div style={{ width: '100%' }}>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500 }}>Extremos de Carga</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', alignItems: 'center' }}>
                            <div style={{ textAlign: 'center' }}>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>MÁXIMO</span>
                                <h4 style={{ color: 'var(--text-primary)', fontSize: '1.1rem' }}>{kpis.pozoMayorKilos.toFixed(0)} <span style={{ fontSize: '0.8rem' }}>kg</span></h4>
                            </div>
                            <div style={{ width: '1px', height: '30px', background: 'var(--border-color)' }}></div>
                            <div style={{ textAlign: 'center' }}>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>MÍNIMO</span>
                                <h4 style={{ color: 'var(--text-primary)', fontSize: '1.1rem' }}>{kpis.pozoMenorKilos.toFixed(0)} <span style={{ fontSize: '0.8rem' }}>kg</span></h4>
                            </div>
                        </div>
                    </div>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Desv Peor: <b>{kpis.pozoMayorDesviacion}</b>
                </div>
            </div>

        </div>
    );
}
