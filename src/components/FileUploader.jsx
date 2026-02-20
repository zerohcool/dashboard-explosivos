import React, { useCallback, useState } from 'react';
import { UploadCloud, FileSpreadsheet, ListX, CheckCircle } from 'lucide-react';
import { parseExcelFile } from '../utils/excelParser';
import { toast } from 'sonner';

export default function FileUploader({ onDataLoaded }) {
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [errors, setErrors] = useState([]);
    const [warnings, setWarnings] = useState([]);

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const processFile = async (file) => {
        if (!file) return;

        if (!file.name.endsWith('.xlsx')) {
            toast.error('Formato no válido. Debe ser un archivo .xlsx');
            return;
        }

        setIsProcessing(true);
        setErrors([]);
        setWarnings([]);

        try {
            const result = await parseExcelFile(file);

            if (!result.isValid) {
                setErrors(result.errors);
                toast.error('El archivo contiene errores de validación.');
            } else {
                if (result.warnings.length > 0) {
                    setWarnings(result.warnings);
                    toast.warning('Archivo cargado con advertencias (columnas extra).');
                } else {
                    toast.success('Archivo procesado correctamente.');
                }

                // Retrasamos un segundo la carga para mostrar el feedback si es exitoso
                setTimeout(() => {
                    onDataLoaded(result);
                }, 800);
            }
        } catch (err) {
            console.error(err);
            toast.error(err.message || 'Error desconocido al procesar el Excel.');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            processFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileInput = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            processFile(e.target.files[0]);
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div
                className={`card dropzone ${isDragging ? 'active' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-upload').click()}
            >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                    <UploadCloud size={64} color={isDragging ? 'var(--brand-primary)' : 'var(--text-tertiary)'} />
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                        {isProcessing ? 'Procesando archivo...' : 'Sube tu archivo de carguío'}
                    </h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Arrastra y suelta tu archivo <b>.xlsx</b> aquí, o haz clic para buscar.
                    </p>
                    <input
                        type="file"
                        id="file-upload"
                        accept=".xlsx"
                        style={{ display: 'none' }}
                        onChange={handleFileInput}
                    />
                </div>
            </div>

            {/* Mostrar Errores */}
            {errors.length > 0 && (
                <div className="card fade-in" style={{ marginTop: '1.5rem', borderLeft: '4px solid var(--status-critical)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                        <ListX color="var(--status-critical)" />
                        <h3 style={{ color: 'var(--status-critical)' }}>Errores encontrados ({errors.length})</h3>
                    </div>
                    <div style={{ maxHeight: '300px', overflowY: 'auto', fontSize: '0.9rem' }}>
                        <ul style={{ listStylePosition: 'inside', color: 'var(--text-secondary)' }}>
                            {errors.map((err, i) => (
                                <li key={i} style={{ padding: '4px 0', borderBottom: '1px solid var(--border-color)' }}>
                                    {err}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {/* Mostrar Advertencias si hay y no hay errores (para que no se amontone todo) */}
            {warnings.length > 0 && errors.length === 0 && (
                <div className="card fade-in" style={{ marginTop: '1.5rem', borderLeft: '4px solid var(--status-warning)' }}>
                    <h3 style={{ color: 'var(--status-warning)', marginBottom: '0.5rem' }}>Advertencias</h3>
                    <ul style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        {warnings.map((warn, i) => <li key={i}>{warn}</li>)}
                    </ul>
                </div>
            )}
        </div>
    );
}
