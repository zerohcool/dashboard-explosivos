import React, { useMemo } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine, Cell,
    PieChart, Pie
} from 'recharts';

export default function ToleranceCharts({ data, kpis }) {
    // Preparamos datos para desviación
    const desviacionData = useMemo(() => {
        return data.map(pozo => ({
            name: pozo["N° Pozo"],
            desviacion: parseFloat(pozo.__desviacion_porcentaje.toFixed(2)),
            estado: pozo.__estado
        }));
    }, [data]);

    // Preparamos datos para Primas
    const primasData = useMemo(() => {
        return [
            { name: 'Dobles', value: kpis.primas.dobles, color: '#3b82f6' },
            { name: 'Triples', value: kpis.primas.triples, color: '#f59e0b' },
            { name: 'Cuádruples', value: kpis.primas.cuadruples, color: '#ef4444' }
        ].filter(item => item.value > 0);
    }, [kpis.primas]);

    const getColorForState = (estado) => {
        switch (estado) {
            case "Correcto": return 'var(--status-success)';
            case "Advertencia": return 'var(--status-warning)';
            case "Crítico": return 'var(--status-critical)';
            default: return '#ccc';
        }
    };

    const CustomTooltipDesviacion = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const dataPoint = payload[0].payload;
            return (
                <div style={{ backgroundColor: '#fff', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}>
                    <p style={{ margin: 0, fontWeight: 'bold' }}>Pozo: {label}</p>
                    <p style={{ margin: 0, color: getColorForState(dataPoint.estado) }}>
                        Desviación: {dataPoint.desviacion}%
                    </p>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#666' }}>
                        Estado: {dataPoint.estado}
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2rem'
        }}>
            {/* Gráfico de Desviación % */}
            <div className="card">
                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>Desviación por Pozo (%)</h3>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <BarChart data={desviacionData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip content={<CustomTooltipDesviacion />} />
                            <ReferenceLine y={0} stroke="#000" />
                            <Bar dataKey="desviacion" radius={[4, 4, 0, 0]}>
                                {desviacionData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={getColorForState(entry.estado)} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Gráfico de N° Primas */}
            <div className="card">
                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>Distribución por N° Primas</h3>
                <div style={{ width: '100%', height: 300 }}>
                    {primasData.length > 0 ? (
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={primasData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                >
                                    {primasData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value, name) => [`${value} pozos`, name]}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }}
                                />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}>
                            No hay datos de primas múltiples para mostrar.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
