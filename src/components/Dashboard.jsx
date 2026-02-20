import React from 'react';
import KPICards from './KPICards';
import ToleranceCharts from './ToleranceCharts';
import DataTable from './DataTable';
import { RotateCcw } from 'lucide-react';

export default function Dashboard({ data, kpis, onReset }) {
    if (!data || data.length === 0) return null;

    return (
        <div className="fade-in" style={{ paddingBottom: '3rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Resultados del Análisis</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Fecha de Carguío: <b>{kpis.fechaCarguio}</b> | Vale: <b>{kpis.nVale}</b>
                    </p>
                </div>
                <button
                    onClick={onReset}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                        padding: '10px 16px', borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                        color: 'var(--text-primary)', fontWeight: 500,
                        transition: 'all 0.2s', boxShadow: 'var(--shadow-sm)'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
                >
                    <RotateCcw size={18} /> Cargar Nuevo Archivo
                </button>
            </div>

            <KPICards kpis={kpis} />

            <ToleranceCharts data={data} kpis={kpis} />

            <DataTable data={data} />
        </div>
    );
}
