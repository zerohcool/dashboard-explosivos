import * as XLSX from 'xlsx';
import { validateExcelData } from './validator';

/**
 * Lee y parsea el archivo de Excel subido.
 * @param {File} file - El archivo a procesar
 * @returns {Promise<Object>} Resuelve con la metadata de validación y datos procesados
 */
export const parseExcelFile = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });

                // Solo procesamos la primera hoja según los requerimientos
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];

                // Convertimos a JSON. defval: "" asegura que campos vacíos aparezcan
                const json = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

                if (json.length === 0) {
                    throw new Error('El archivo está vacío o no se pudo leer.');
                }

                // Obtener cabeceras directamente usando raw sheet o keys de la primera fila
                // Usamos sheet_to_json con cabeceras explícitas
                const headerRow = XLSX.utils.sheet_to_json(worksheet, { header: 1 })[0];

                // Limpiamos headers de posibles espacios fantasma, vacíos o "puntos" perdidos por exportación de Excel
                const cleanHeaders = (headerRow || [])
                    .map(h => typeof h === 'string' ? h.trim() : h)
                    .filter(h => h && h !== "." && h !== "");

                // Limpiamos las keys de cada fila ignorando las keys vacías o de puntito
                const cleanedJson = json.map(row => {
                    const newRow = {};
                    Object.keys(row).forEach(key => {
                        const cleanKey = key.trim();
                        if (cleanKey && cleanKey !== ".") {
                            newRow[cleanKey] = row[key];
                        }
                    });
                    return newRow;
                });

                const validationResult = validateExcelData(cleanedJson, cleanHeaders);

                if (validationResult.isValid) {
                    // Importa bajo demanda para no circular dependencias o úsalo arriba
                    import('./deviationCalculator.js').then(({ procesarResultadosCarguio }) => {
                        const enrichedData = procesarResultadosCarguio(validationResult.validatedData);
                        resolve({
                            ...validationResult,
                            ...enrichedData // inyecta kpis y resultadosPozos
                        });
                    });
                } else {
                    resolve(validationResult);
                }

            } catch (error) {
                reject(error);
            }
        };

        reader.onerror = () => {
            reject(new Error("Hubo un error al leer el archivo."));
        };

        reader.readAsArrayBuffer(file);
    });
};
