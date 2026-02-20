import React, { useState } from 'react';

export default function DataTable({ data }) {
    const [filter, setFilter] = useState('Todos');

    const filteredData = data.filter(row => {
        if (filter === 'Todos') return true;
        return row.__estado === filter;
    });

    const getStatusBadge = (estado) => {
        let bg, color;
        switch (estado) {
            case "Correcto":
                bg = 'var(--status-success-bg)'; color = 'var(--status-success)'; break;
            case "Advertencia":
                bg = 'var(--status-warning-bg)'; color = 'var(--status-warning)'; break;
            case "Crítico":
                bg = 'var(--status-critical-bg)'; color = 'var(--status-critical)'; break;
            default:
                bg = '#f1f5f9'; color = '#64748b';
        }
        return (
            <span style={{
                backgroundColor: bg, color: color, padding: '4px 8px',
                borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600
            }}>
                {estado}
            </span>
        );
    };

    return (
        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.1rem' }}>Detalle de Pozos</h3>
                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    style={{
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-secondary)',
                        outline: 'none',
                        fontSize: '0.9rem'
                    }}
                >
                    <option value="Todos">Todos los estados</option>
                    <option value="Correcto">Correctos</option>
                    <option value="Advertencia">Advertencias</option>
                    <option value="Crítico">Críticos</option>
                </select>
            </div>

            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left', color: 'var(--text-secondary)' }}>
                            <th style={{ padding: '12px 16px' }}>Pozo</th>
                            <th style={{ padding: '12px 16px' }}>Diámetro</th>
                            <th style={{ padding: '12px 16px' }}>Long. Real</th>
                            <th style={{ padding: '12px 16px' }}>Carga Fondo</th>
                            <th style={{ padding: '12px 16px' }}>Kg/m Teórico</th>
                            <th style={{ padding: '12px 16px' }}>Kg/m Real</th>
                            <th style={{ padding: '12px 16px' }}>Desviación</th>
                            <th style={{ padding: '12px 16px' }}>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.map((row, idx) => (
                            <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background-color 0.2s' }}>
                                <td style={{ padding: '12px 16px', fontWeight: 500 }}>{row["N° Pozo"]}</td>
                                <td style={{ padding: '12px 16px' }}>{row.__diametro_mm_asumido} mm</td>
                                <td style={{ padding: '12px 16px' }}>{row["Longitud Real [m]"]} m</td>
                                <td style={{ padding: '12px 16px' }}>{row["Carga fondo"]} kg</td>
                                <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>
                                    {row.__kg_teorico_metro.toFixed(2)}
                                </td>
                                <td style={{ padding: '12px 16px', fontWeight: 500 }}>
                                    {row.__kg_real_metro.toFixed(2)}
                                </td>
                                <td style={{ padding: '12px 16px' }}>
                                    <span style={{
                                        color: row.__desviacion_porcentaje > 0 ? 'var(--status-warning)' : 'var(--brand-primary)',
                                        fontWeight: 600
                                    }}>
                                        {row.__desviacion_kg > 0 ? '+' : ''}{row.__desviacion_kg.toFixed(1)} kg ({row.__desviacion_porcentaje > 0 ? '+' : ''}{row.__desviacion_porcentaje.toFixed(1)}%)
                                    </span>
                                </td>
                                <td style={{ padding: '12px 16px' }}>
                                    {getStatusBadge(row.__estado)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {filteredData.length === 0 && (
                    <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
                        No hay pozos que coincidan con el filtro seleccionado.
                    </div>
                )}
            </div>
        </div>
    );
}
