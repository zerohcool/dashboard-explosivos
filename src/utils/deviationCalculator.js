// Tabla de Densidad por Producto y sus Tolerancias (%)
export const PRODUCTOS_DATA = {
    "ANFO": { densidad_gcc: 0.77, tolerancia_porcentaje: 3 },
    "Blendex 930": { densidad_gcc: 1.00, tolerancia_porcentaje: 5 },
    "Blendex 940": { densidad_gcc: 1.20, tolerancia_porcentaje: 5 },
    "Blendex 950": { densidad_gcc: 1.32, tolerancia_porcentaje: 5 },
    "Emultex": { densidad_gcc: 1.32, tolerancia_porcentaje: 3 },
    "Vertex 930": { densidad_gcc: 1.00, tolerancia_porcentaje: 5 },
    "Vertex 940": { densidad_gcc: 1.23, tolerancia_porcentaje: 5 },
    "Vertex 950": { densidad_gcc: 1.32, tolerancia_porcentaje: 5 },
    "Vertex 970": { densidad_gcc: 1.34, tolerancia_porcentaje: 5 },
    "Vertex S": { densidad_gcc: 1.29, tolerancia_porcentaje: 5 }
};

// Fórmula para calcular kg/m teórico:
// Área del círculo del pozo = π * (radio en cm)²
// Volumen de 1 metro = Área (cm²) * 100 cm
// Kilogramos = (Volumen (cm³) * Densidad (g/cc)) / 1000
// ---
// Simplificando (con diámetro en mm):
// Radio (cm) = (D / 2) / 10 = D / 20
// Volumen de 1m (cm³) = π * (D/20)² * 100 = π * (D²/400) * 100 = (π * D²)/4
// Kilos teóricos/m = ((π * D²)/4) * Densidad / 1000

/**
 * Calcula el kg/m teórico exacto vía fórmula en vez de tabla tabulada 
 * para soportar cualquier densidad o diámetro interpolado o atípico
 * en caso de que en el Excel no sea exacto a la tabla.
 * No obstante, usa la lógica para matchear con los datos tabulados si aplica.
 *
 * @param {number} diametro_mm - Diámetro del pozo en milímetros
 * @param {number} densidad_gcc - Densidad del producto en g/cc
 * @returns {number} Kilos teóricos por metro de columna
 */
export function calcularKgMetroTeorico(diametro_mm, densidad_gcc) {
    // Aplicamos la fórmula: Kg/m = (π * (diametro_mm)² / 4) * densidad / 1000
    const area_cm2 = Math.PI * Math.pow(diametro_mm / 20, 2);
    const volumen_cm3_por_metro = area_cm2 * 100;
    const gramos_por_metro = volumen_cm3_por_metro * densidad_gcc;
    return gramos_por_metro / 1000;
}

/**
 * Función principal para procesar y enriquecer los datos de carguío
 * @param {Array<Object>} validatedData - Filas válidas pasadas por validador
 * @returns {Object} { resultadosPozos, kpis }
 */
export function procesarResultadosCarguio(validatedData) {
    let totalKilosExplosivo = 0;
    let pozoMenorKilos = Number.MAX_VALUE;
    let pozoMayorKilos = 0;

    let sumDesviacionPorcentaje = 0;
    let countPozosCalculados = 0;
    let countCorrectos = 0;
    let countAdvertencias = 0;
    let countCriticos = 0;

    let primasCount = { dobles: 0, triples: 0, cuadruples: 0 };
    let pozoMayorDesviacion = { nPozo: null, desv: 0 };
    let pozoMenorDesviacion = { nPozo: null, desv: Number.MAX_VALUE };

    const pozosEnriquecidos = validatedData.map((row) => {
        const nPozo = row["N° Pozo"];
        const tipoExplosivo = String(row["Tipo"]).trim();
        // Diámetro, para soporte a pulgadas (ej: "1 1/2" a decimal o extrae solo el real)
        // Asumiremos en primera instancia que Diametro contiene el numérico, pero si la data
        // es en pulgadas text (ej: 7 7/8), se debería mapear, pero aquí usaremos el mm asumido o el dato
        // Para mitigar texto mixto, se intentará usar parseFloat si es que viene en mm
        // *Nota: ajustaremos según los datos reales si Diametro trae las pulgadas
        const diametro_str = String(row["Diametro"]).replace(",", ".");
        const diametroVal = parseFloat(diametro_str);

        // Si viene en pulgadas numéricas planas, las pasamos a mm. Ej: si es menor a 20, es pulgada
        let diametro_mm = diametroVal;
        if (diametroVal > 0 && diametroVal < 20) {
            diametro_mm = diametroVal * 25.4;
        }

        const cargaFondo = parseFloat(row["Carga fondo"]);
        const longitudReal = parseFloat(row["Longitud Real [m]"]);
        const nPrimas = parseInt(row["N° Primas"] || 0, 10);

        // Métricas sumatorias
        totalKilosExplosivo += cargaFondo;
        if (cargaFondo < pozoMenorKilos) pozoMenorKilos = cargaFondo;
        if (cargaFondo > pozoMayorKilos) pozoMayorKilos = cargaFondo;

        if (nPrimas === 2) primasCount.dobles++;
        if (nPrimas === 3) primasCount.triples++;
        if (nPrimas === 4) primasCount.cuadruples++;

        // Lógica principal de desviación
        const productoRef = PRODUCTOS_DATA[tipoExplosivo];
        // Se usa densidad de tabla si se encuentra o 1 por default, se usa densidad in situ si viene para sobreescribir
        let densidadUsar = productoRef ? productoRef.densidad_gcc : 1.25;
        let tolerancia_permitida = productoRef ? productoRef.tolerancia_porcentaje : 5;

        // Si explícitamente viene Den in situ válida la usamos con preferencia sobre la de tabla, aunque la tolerancia sigue siendo de tabla.
        const denInSitu = parseFloat(String(row["Den. in situ"] || "").replace(",", "."));
        if (!isNaN(denInSitu) && denInSitu > 0) {
            densidadUsar = denInSitu;
        }

        let desviacion_porcentaje = 0;
        let desviacion_kg = 0;
        let estado = "No Calculable";

        let kg_teorico_metro = 0;
        let kg_real_metro = 0;

        if (!isNaN(diametro_mm) && !isNaN(longitudReal) && longitudReal > 0) {
            kg_real_metro = cargaFondo / longitudReal;
            kg_teorico_metro = calcularKgMetroTeorico(diametro_mm, densidadUsar);

            desviacion_kg = kg_real_metro - kg_teorico_metro;
            // abs() o no? Mantendremos el signo para identificar si es sobrecarga o subcarga, 
            // pero para "tolerancia" usamos el abs()
            desviacion_porcentaje = (desviacion_kg / kg_teorico_metro) * 100;
            const abs_desviacion = Math.abs(desviacion_porcentaje);

            // Clasificación
            if (abs_desviacion <= tolerancia_permitida) {
                estado = "Correcto";
                countCorrectos++;
            } else if (abs_desviacion <= tolerancia_permitida * 2) {
                // Criterio de advertencia: superaste tolerancia pero inferior al doble de ella. 
                // Si tienes otro criterio, lo adaptaremos luego
                estado = "Advertencia";
                countAdvertencias++;
            } else {
                estado = "Crítico";
                countCriticos++;
            }

            sumDesviacionPorcentaje += abs_desviacion;
            countPozosCalculados++;

            if (abs_desviacion > Math.abs(pozoMayorDesviacion.desv)) {
                pozoMayorDesviacion = { nPozo, desv: desviacion_porcentaje };
            }
            if (abs_desviacion < pozoMenorDesviacion.desv) {
                pozoMenorDesviacion = { nPozo, desv: desviacion_porcentaje };
            }
        }

        return {
            ...row,
            __diametro_mm_asumido: diametro_mm.toFixed(2),
            __densidad_asumida: densidadUsar,
            __kg_teorico_metro: kg_teorico_metro,
            __kg_real_metro: kg_real_metro,
            __desviacion_kg: desviacion_kg,
            __desviacion_porcentaje: desviacion_porcentaje,
            __estado: estado
        };
    });

    const promedioDesviacion = countPozosCalculados > 0
        ? (sumDesviacionPorcentaje / countPozosCalculados)
        : 0;

    return {
        resultadosPozos: pozosEnriquecidos,
        kpis: {
            fechaCarguio: validatedData.length > 0 ? validatedData[0]["Fecha Carguío Adelanto"] : "-",
            nVale: validatedData.length > 0 ? validatedData[0]["Vale"] || "-" : "-",
            // Asumimos el producto más usado o el del primer registro como general
            productoPrincipal: validatedData.length > 0 ? validatedData[0]["Tipo"] : "-",

            totalKilosExplosivo: totalKilosExplosivo,
            pozoMenorKilos: pozoMenorKilos === Number.MAX_VALUE ? 0 : pozoMenorKilos,
            pozoMayorKilos: pozoMayorKilos,
            totalPozos: validatedData.length,

            primas: primasCount,

            promedioDesviacion: promedioDesviacion,
            pozosFueraTolerancia: countAdvertencias + countCriticos,
            pozoMayorDesviacion: pozoMayorDesviacion.nPozo ? `${pozoMayorDesviacion.nPozo} (${pozoMayorDesviacion.desv.toFixed(1)}%)` : "-",
            pozoMenorDesviacion: pozoMenorDesviacion.nPozo ? `${pozoMenorDesviacion.nPozo} (${pozoMenorDesviacion.desv.toFixed(1)}%)` : "-",

            statsStatus: {
                correctos: countCorrectos,
                advertencias: countAdvertencias,
                criticos: countCriticos
            }
        }
    };
}
