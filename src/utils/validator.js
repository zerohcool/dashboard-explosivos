export const REQUIRED_COLUMNS = [
    "Fecha Carguío Adelanto",
    "Fase",
    "Banco",
    "N° Pozo",
    "Malla",
    "Diametro",
    "Longitud Dis. [m]",
    "Longitud Real [m]",
    "Longitud S/Acotar [m]",
    "Taco (m)",
    "Agua (m)",
    "Temperatura",
    "N° Primas",
    "ID Prima",
    "Carga fondo",
    "Tipo",
    "Camion",
    "Carga columna",
    "Tipo.",
    "Camion.",
    "Operador",
    "Den. in situ",
    "Comentarios",
    "Fotos",
    "Vale"
];

const NON_EMPTY_FIELDS = ["Carga fondo", "Tipo", "Camion", "Operador"];
const NUMERIC_FIELDS = [
    "Carga fondo",
    "Longitud Real [m]",
    "Longitud Dis. [m]",
    "Longitud S/Acotar [m]",
    "Taco (m)"
];
const POSITIVE_FIELDS = ["Carga fondo", "Longitud Real [m]", "Longitud Dis. [m]", "Longitud S/Acotar [m]"];

/**
 * Valida la estructura y los datos del array resultante de un archivo Excel.
 * @param {Array<Object>} data - Datos parseados del excel
 * @param {Array<string>} headers - Cabeceras del excel
 * @returns {Object} { isValid, errors, warnings, validatedData }
 */
export function validateExcelData(data, headers) {
    const errors = [];
    const warnings = [];

    // 1. Validaciones estructurales de cabeceras
    const missingColumns = REQUIRED_COLUMNS.filter(col => !headers.includes(col));
    const extraColumns = headers.filter(col => !REQUIRED_COLUMNS.includes(col));

    if (missingColumns.length > 0) {
        errors.push(`Faltan columnas requeridas: ${missingColumns.join(', ')}`);
        return { isValid: false, errors, warnings, validatedData: [] };
    }

    if (extraColumns.length > 0) {
        warnings.push(`Existen columnas adicionales que serán ignoradas: ${extraColumns.join(', ')}`);
    }

    if (data.length === 0) {
        errors.push("El archivo no contiene registros válidos.");
        return { isValid: false, errors, warnings, validatedData: [] };
    }

    let uniqueDate = null;
    const validatedData = [];

    // 2. Validación fila a fila
    data.forEach((row, index) => {
        // Fila del excel general: index + 2 (considerando que la 1 es el header)
        const rowNum = index + 2;

        // --- Validación de Fecha ---
        const dateValue = row["Fecha Carguío Adelanto"];
        if (dateValue) {
            if (uniqueDate === null) {
                uniqueDate = dateValue;
            } else if (dateValue !== uniqueDate) {
                errors.push(`Fila ${rowNum} - Fecha Carguío Adelanto: Existen múltiples fechas en el archivo. Se esperaba [${uniqueDate}] pero se encontró [${dateValue}].`);
            }
        } else {
            errors.push(`Fila ${rowNum} - Fecha Carguío Adelanto: No puede estar vacío.`);
        }

        // --- Campos Obligatorios No Vacíos ---
        NON_EMPTY_FIELDS.forEach(field => {
            if (row[field] === undefined || row[field] === null || String(row[field]).trim() === "") {
                errors.push(`Fila ${rowNum} - ${field}: Es un campo obligatorio y está vacío.`);
            }
        });

        // --- Campos Numéricos Obligatorios ---
        NUMERIC_FIELDS.forEach(field => {
            const val = row[field];
            if (val === undefined || val === null || val === "") {
                errors.push(`Fila ${rowNum} - ${field}: Es obligatorio y no puede estar vacío.`);
            } else if (isNaN(Number(val))) {
                errors.push(`Fila ${rowNum} - ${field}: Debe ser un valor numérico.`);
            }
        });

        // --- Validaciones Adicionales ---
        const nPrimas = row["N° Primas"];
        if (nPrimas !== undefined && nPrimas !== null && nPrimas !== "") {
            if (isNaN(Number(nPrimas))) {
                errors.push(`Fila ${rowNum} - N° Primas: Debe ser numérico.`);
            }
        }

        // --- Agua y Temperatura (Opcionales numéricos) ---
        const agua = row["Agua (m)"];
        if (agua !== undefined && agua !== null && agua !== "") {
            if (isNaN(Number(agua))) {
                errors.push(`Fila ${rowNum} - Agua (m): Si se especifica, debe ser numérico.`);
            } else if (Number(agua) < 0) {
                errors.push(`Fila ${rowNum} - Agua (m): No puede ser negativo.`);
            }
        }

        const temp = row["Temperatura"];
        if (temp !== undefined && temp !== null && temp !== "") {
            if (isNaN(Number(temp))) {
                errors.push(`Fila ${rowNum} - Temperatura: Si se especifica, debe ser numérico.`);
            }
        }

        const longitudReal = Number(row["Longitud Real [m]"]);
        if (!isNaN(longitudReal) && longitudReal === 0) {
            errors.push(`Fila ${rowNum} - Longitud Real [m]: No puede ser 0.`);
        }

        // Longitudes y cargas no negativas
        POSITIVE_FIELDS.forEach(field => {
            const val = Number(row[field]);
            if (!isNaN(val) && val < 0) {
                errors.push(`Fila ${rowNum} - ${field}: No puede contener valores negativos.`);
            }
        });

        // Formatear numéricos al validatedData (manteniendo original y sanitizado)
        const processedRow = { ...row };
        // Aquí puedes añadir transformaciones adicionales si necesitas parsear todo a numbers
        validatedData.push(processedRow);
    });

    return {
        isValid: errors.length === 0,
        errors,
        warnings,
        validatedData: errors.length === 0 ? validatedData : []
    };
}
