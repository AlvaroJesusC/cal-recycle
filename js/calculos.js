/**
 * FACTORES DE EMISIÓN AJUSTADOS PARA PERÚ
 * Contiene los coeficientes de CO₂ (en kg) para diferentes actividades y consumos
 * Estos valores se multiplican por el consumo del usuario para calcular emisiones
 */
const FACTORES = {
    // Emisiones por servicios básicos (consumo mensual)
    electricidad: 0.18,      // kg CO₂ por kWh
    gas: 2.0,                // kg CO₂ por m³
    agua: 0.35,              // kg CO₂ por m³

    // Emisiones por tipo de vehículo (kg CO₂ por km)
    vehiculo: {
        none: 0,             // Sin vehículo
        motorcycle: 0.06,    // Motocicleta
        small: 0.12,         // Auto pequeño
        medium: 0.15,        // Auto mediano
        large: 0.20,         // Auto grande
        diesel: 0.17         // Vehículo diesel
    },

    // Transporte público (kg CO₂ por viaje)
    transportePublico: 0.05,

    // Vuelos (kg CO₂ por vuelo anual)
    vuelo: 250,

    // Dietas (kg CO₂ anuales)
    dieta: {
        'high-meat': 2500,      // Alto consumo de carne
        'medium-meat': 1900,    // Consumo medio de carne
        'low-meat': 1500,       // Bajo consumo de carne
        'pescatarian': 1200,    // Solo pescado
        'vegetarian': 1000,     // Sin carne
        'vegan': 800            // Vegana
    },

    // Compras de ropa (kg CO₂ anuales)
    ropa: {
        low: 120,           // Bajo consumo
        medium: 350,        // Consumo medio
        high: 600,          // Alto consumo
        'very-high': 900    // Muy alto consumo
    },

    // Compras de electrónicos (kg CO₂ anuales)
    electronicos: {
        low: 100,           // Bajo consumo
        medium: 250,        // Consumo medio
        high: 450,          // Alto consumo
        'very-high': 700    // Muy alto consumo
    },

    // Streaming (kg CO₂ por hora de visualización)
    streaming: 55,

    // Ahorro por reciclaje de materiales (kg CO₂ por año)
    reciclaje: {
        plastic: 180,       // Reciclaje de plástico
        paper: 230,         // Reciclaje de papel
        glass: 80,          // Reciclaje de vidrio
        metal: 160,         // Reciclaje de metal
        electronics: 150,   // Reciclaje de electrónicos
        textiles: 120,      // Reciclaje de textiles
        compost: 200,       // Compostaje
        reusable: 90        // Uso de reutilizables
    }
};

// Promedio anual de emisiones de CO₂ per cápita en Perú (kg CO₂/año)
const PROMEDIO_EMISIONES_PERU = 4500;

// Cantidad de CO₂ que absorbe un árbol anualmente (kg CO₂/año)
const ABSORCION_ARBOL = 21;

// Descuentos por consumo de alimentos locales
const DESCUENTOS_LOCAL = {
    'low': 1.0,         // Sin descuento
    'medium': 0.90,     // 10% descuento
    'high': 0.80,       // 20% descuento
    'very-high': 0.70   // 30% descuento
};

/**
 * FUNCIONES UTILITARIAS
 * Funciones auxiliares para manipular el DOM y obtener valores
 */

/**
 * Obtiene el valor de un elemento del formulario
 * @param {string} id - ID del elemento HTML
 * @param {boolean} esCheckbox - true si es checkbox, false si es input numérico
 * @returns {number|boolean} Valor del elemento
 */
const obtenerValorInput = (id, esCheckbox = false) => {
    const elemento = document.getElementById(id);
    return esCheckbox ? elemento.checked : (parseFloat(elemento.value) || 0);
};

/**
 * Actualiza el contenido de texto de un elemento HTML
 * @param {string} id - ID del elemento a actualizar
 * @param {string|number} valor - Nuevo valor a mostrar
 */
const actualizarElemento = (id, valor) => {
    document.getElementById(id).textContent = valor;
};

/**
 * Actualiza una barra de progreso visual con emisiones y porcentaje
 * @param {string} id - ID del elemento a actualizar
 * @param {number} emisiones - Cantidad de emisiones en kg
 * @param {number} porcentaje - Porcentaje a mostrar (0-100)
 */
const actualizarBarra = (id, emisiones, porcentaje) => {
    actualizarElemento(id, `${emisiones.toLocaleString()} kg`);
    document.getElementById(`${id}Width`).style.width = `${porcentaje}%`;
};

/**
 * FUNCIONES DE CÁLCULO POR CATEGORÍA
 * Calculan las emisiones de CO₂ para cada área de la huella de carbono
 */

/**
 * Calcula las emisiones anuales de energía (electricidad, gas, agua)
 * @param {number} electricidad - Consumo mensual en kWh
 * @param {number} gas - Consumo mensual en m³
 * @param {number} agua - Consumo mensual en m³
 * @returns {number} Emisiones totales anuales en kg CO₂
 */
const calcularEnergia = (electricidad, gas, agua) => {
    return Math.round(
        (electricidad * FACTORES.electricidad +
            gas * FACTORES.gas +
            agua * FACTORES.agua) * 12  // Multiplicar por 12 meses
    );
};

/**
 * Calcula las emisiones anuales de transporte (auto, público, vuelos)
 * @param {string} tipoVehiculo - Tipo de vehículo usado
 * @param {number} kmAuto - Km recorridos en auto por mes
 * @param {number} transportePublico - Viajes en transporte público por semana
 * @param {number} vuelos - Número de vuelos por año
 * @returns {number} Emisiones totales anuales en kg CO₂
 */
const calcularTransporte = (tipoVehiculo, kmAuto, transportePublico, vuelos) => {
    return Math.round(
        kmAuto * FACTORES.vehiculo[tipoVehiculo] * 12 +           // Auto: km/mes × 12
        transportePublico * 20 * FACTORES.transportePublico * 52 + // Público: viajes/semana × 20 km × 52 semanas
        vuelos * FACTORES.vuelo                                    // Vuelos: número × factor
    );
};

/**
 * Calcula las emisiones anuales de alimentación según dieta
 * Incluye ajustes por desperdicio y consumo local
 * @param {string} dieta - Tipo de dieta seleccionada
 * @param {number} desperdicioComida - Porcentaje de comida desperdiciada (0-100)
 * @param {string} comidaLocal - Nivel de consumo local
 * @returns {number} Emisiones anuales en kg CO₂
 */
const calcularAlimentos = (dieta, desperdicioComida, comidaLocal) => {
    let emisiones = FACTORES.dieta[dieta];
    emisiones *= (1 + desperdicioComida / 100);          // Ajuste por desperdicio
    emisiones *= DESCUENTOS_LOCAL[comidaLocal];          // Ajuste por consumo local
    return Math.round(emisiones);
};

/**
 * Calcula las emisiones anuales de consumo (ropa, electrónicos, streaming)
 * @param {string} ropa - Nivel de compra de ropa
 * @param {string} electronicos - Nivel de compra de electrónicos
 * @param {number} streaming - Horas de streaming por mes
 * @returns {number} Emisiones totales anuales en kg CO₂
 */
const calcularConsumo = (ropa, electronicos, streaming) => {
    return Math.round(
        FACTORES.ropa[ropa] +
        FACTORES.electronicos[electronicos] +
        streaming * FACTORES.streaming * 12  // Horas/mes × factor × 12 meses
    );
};

/**
 * Calcula el ahorro de emisiones por reciclaje y prácticas sostenibles
 * @param {Object} datosReciclaje - Objeto con booleanos para cada tipo de material reciclado
 * @returns {number} Total de CO₂ ahorrado en kg
 */
const calcularAhorrosReciclaje = (datosReciclaje) => {
    const materiales = ['plastic', 'paper', 'glass', 'metal', 'electronics', 'textiles', 'compost', 'reusable'];
    return Math.round(
        materiales.reduce((total, material) =>
            total + (datosReciclaje[material] ? FACTORES.reciclaje[material] : 0), 0
        )
    );
};

/**
 * FUNCIÓN PRINCIPAL DE CÁLCULO
 * Recopila todos los datos del formulario, calcula emisiones por categoría,
 * genera visualizaciones y guarda los datos en la base de datos
 */
function calculateCarbon() {
    // ========== PASO 1: RECOLECTAR DATOS DE ENTRADA ==========
    const datos = {
        // Consumo de energía (valores mensuales)
        electricidad: obtenerValorInput('electricity'),
        gas: obtenerValorInput('gas'),
        agua: obtenerValorInput('water'),

        // Datos de transporte
        tipoVehiculo: document.getElementById('vehicleType').value,
        kmAuto: obtenerValorInput('carKm'),
        transportePublico: obtenerValorInput('publicTransport'),
        vuelos: obtenerValorInput('flights'),

        // Datos de alimentación
        dieta: document.getElementById('diet').value,
        desperdicioComida: obtenerValorInput('foodWaste'),
        comidaLocal: document.getElementById('localFood').value,

        // Datos de consumo
        ropa: document.getElementById('clothing').value,
        electronicos: document.getElementById('electronics').value,
        streaming: obtenerValorInput('streaming'),

        // Datos de reciclaje (checkboxes)
        reciclaje: {
            plastic: obtenerValorInput('recyclePlastic', true),
            paper: obtenerValorInput('recyclePaper', true),
            glass: obtenerValorInput('recycleGlass', true),
            metal: obtenerValorInput('recycleMetal', true),
            electronics: obtenerValorInput('recycleElectronics', true),
            textiles: obtenerValorInput('recycleTextiles', true),
            compost: obtenerValorInput('compost', true),
            reusable: obtenerValorInput('reusable', true)
        }
    };

    // ========== PASO 2: CALCULAR EMISIONES POR CATEGORÍA ==========
    const emisiones = {
        energia: calcularEnergia(datos.electricidad, datos.gas, datos.agua),
        transporte: calcularTransporte(datos.tipoVehiculo, datos.kmAuto, datos.transportePublico, datos.vuelos),
        alimentos: calcularAlimentos(datos.dieta, datos.desperdicioComida, datos.comidaLocal),
        consumo: calcularConsumo(datos.ropa, datos.electronicos, datos.streaming)
    };

    // ========== PASO 3: CALCULAR AHORROS Y TOTALES ==========
    const ahorrosReciclaje = calcularAhorrosReciclaje(datos.reciclaje);
    const totalAntesReciclaje = Object.values(emisiones).reduce((suma, val) => suma + val, 0);
    const emisionesTotales = Math.max(0, totalAntesReciclaje - ahorrosReciclaje);

    // ========== PASO 4: CALCULAR PORCENTAJES POR CATEGORÍA ==========
    const porcentajes = Object.keys(emisiones).reduce((acc, clave) => {
        acc[clave] = Math.round((emisiones[clave] / totalAntesReciclaje) * 100);
        return acc;
    }, {});

    // ========== PASO 5: ACTUALIZAR INTERFAZ Y MOSTRAR RESULTADOS ==========
    mostrarResultados(emisiones, ahorrosReciclaje, emisionesTotales, porcentajes);
    mostrarComparacion(emisionesTotales);
    mostrarEquivalencia(emisionesTotales);
    generarRecomendaciones({ ...datos, emisiones, ahorrosReciclaje });

    // ========== PASO 6: MOSTRAR SECCIÓN DE RESULTADOS ==========
    const elementoResultados = document.getElementById('results');
    elementoResultados.classList.remove('hidden');
    elementoResultados.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // ========== PASO 7: GUARDAR EN BASE DE DATOS ==========
    guardarEnBD(emisiones, porcentajes, emisionesTotales);
}

/**
 * FUNCIONES DE VISUALIZACIÓN
 * Actualizan los elementos del DOM para mostrar los resultados al usuario
 */

/**
 * Actualiza todos los valores de emisiones en la interfaz
 * Muestra valores numéricos, porcentajes y barras de progreso
 * @param {Object} emisiones - Emisiones por categoría en kg CO₂
 * @param {number} ahorros - Ahorros por reciclaje en kg CO₂
 * @param {number} total - Emisiones totales en kg CO₂
 * @param {Object} porcentajes - Porcentajes por categoría
 */
const mostrarResultados = (emisiones, ahorros, total, porcentajes) => {
    // Actualizar total y valores de emisiones
    actualizarElemento('totalEmissions', total.toLocaleString());
    actualizarElemento('energyEmissions', emisiones.energia.toLocaleString());
    actualizarElemento('transportEmissions', emisiones.transporte.toLocaleString());
    actualizarElemento('foodEmissions', emisiones.alimentos.toLocaleString());
    actualizarElemento('consumptionEmissions', emisiones.consumo.toLocaleString());
    actualizarElemento('recyclingSavings', ahorros.toLocaleString());

    // Actualizar porcentajes
    actualizarElemento('energyPercent', porcentajes.energia);
    actualizarElemento('transportPercent', porcentajes.transporte);
    actualizarElemento('foodPercent', porcentajes.alimentos);
    actualizarElemento('consumptionPercent', porcentajes.consumo);

    // Actualizar barras de progreso visuales
    actualizarBarra('energyBar', emisiones.energia, porcentajes.energia);
    actualizarBarra('transportBar', emisiones.transporte, porcentajes.transporte);
    actualizarBarra('foodBar', emisiones.alimentos, porcentajes.alimentos);
    actualizarBarra('consumptionBar', emisiones.consumo, porcentajes.consumo);
};

/**
 * Muestra cómo se compara la huella del usuario con el promedio peruano
 * Incluye mensaje personalizado según el nivel de emisiones
 * @param {number} total - Emisiones totales en kg CO₂
 */
const mostrarComparacion = (total) => {
    // Calcular proporción respecto al promedio peruano
    const proporcion = total / PROMEDIO_EMISIONES_PERU;

    // Definir niveles de comparación y mensajes
    const comparaciones = [
        [0.7, '¡Excelente! Estás muy por debajo del promedio peruano', 'star'],
        [1.0, 'Estás por debajo del promedio peruano', 'thumbs-up'],
        [1.3, 'Estás ligeramente por encima del promedio peruano', 'warning'],
        [Infinity, 'Tu huella es significativamente mayor al promedio peruano', 'warning']
    ];

    // Encontrar el nivel correspondiente
    const [umbral, texto, icono] = comparaciones.find(([umbral]) => proporcion < umbral);

    // Mostrar mensaje con icono SVG en el frontend
    const mensajeConIcono = `<img src="svg/${icono}.svg" width="24" height="24" alt="${icono}" style="display: inline-block; vertical-align: middle; margin-right: 8px;">${texto}`;
    document.getElementById('comparison').innerHTML = mensajeConIcono;
};

/**
 * Calcula y muestra la equivalencia en número de árboles necesarios
 * para absorber las emisiones anuales del usuario
 * @param {number} total - Emisiones totales en kg CO₂
 */
const mostrarEquivalencia = (total) => {
    const arbolesNecesarios = Math.round(total / ABSORCION_ARBOL);
    actualizarElemento('equivalence', `${arbolesNecesarios} árboles para absorber estas emisiones anuales`);
};

/**
 * GENERACIÓN DE RECOMENDACIONES
 * Crea recomendaciones personalizadas basadas en el perfil de consumo del usuario
 */

/**
 * Función principal que genera todas las recomendaciones
 * Analiza cada categoría y genera sugerencias prioritarias y específicas
 * @param {Object} datos - Objeto con todos los datos del usuario y sus emisiones
 */
function generarRecomendaciones(datos) {
    const recomendaciones = [];
    const { emisiones, reciclaje } = datos;

    // ========== PASO 1: IDENTIFICAR CATEGORÍA PRIORITARIA ==========
    const categorias = [
        { nombre: 'energía', valor: emisiones.energia },
        { nombre: 'transporte', valor: emisiones.transporte },
        { nombre: 'alimentación', valor: emisiones.alimentos },
        { nombre: 'consumo', valor: emisiones.consumo }
    ].sort((a, b) => b.valor - a.valor);  // Ordenar de mayor a menor

    // Si la categoría principal supera 800 kg, marcarla como prioritaria
    if (categorias[0].valor > 800) {
        recomendaciones.push({
            icono: '<img src="svg/target.svg" width="28" height="28" alt="Prioridad">',
            titulo: `Prioridad: Reduce emisiones de ${categorias[0].nombre}`,
            texto: `Esta categoría representa tu mayor impacto (${categorias[0].valor} kg CO₂/año). Enfócate aquí para resultados rápidos.`,
            impacto: 'Crítico',
            color: 'red'
        });
    }

    // ========== PASO 2: REFUERZO POSITIVO POR RECICLAJE ==========
    const conteoReciclaje = Object.values(reciclaje).filter(Boolean).length;
    if (conteoReciclaje >= 5) {
        recomendaciones.push({
            icono: '<img src="svg/star.svg" width="28" height="28" alt="Excelente">',
            titulo: '¡Excelente trabajo reciclando!',
            texto: `Estás reciclando ${conteoReciclaje} tipos de materiales. Sigue así y motiva a otros a hacer lo mismo.`,
            impacto: 'Positivo',
            color: 'green'
        });
    }

    // ========== PASO 3: GENERAR RECOMENDACIONES ESPECÍFICAS POR CATEGORÍA ==========
    agregarRecomendacionesEnergia(datos, recomendaciones);
    agregarRecomendacionesTransporte(datos, recomendaciones);
    agregarRecomendacionesAlimentos(datos, recomendaciones);
    agregarRecomendacionesConsumo(datos, recomendaciones);
    agregarRecomendacionesReciclaje(reciclaje, recomendaciones);

    // ========== PASO 4: MOSTRAR RECOMENDACIONES EN INTERFAZ ==========
    mostrarRecomendaciones(recomendaciones);
}

/**
 * Agrega recomendaciones sobre energía (electricidad, gas, agua)
 * Sugerencias solo si el consumo es anormalmente alto
 * @param {Object} datos - Datos del usuario
 * @param {Array} recs - Array de recomendaciones para agregar
 */
const agregarRecomendacionesEnergia = (datos, recs) => {
    // Si consumo eléctrico es mayor a 350 kWh/mes
    if (datos.electricidad > 350) {
        recs.push({
            icono: '<img src="svg/lightbulb.svg" width="28" height="28" alt="Energía">',
            titulo: 'Reduce tu consumo eléctrico',
            texto: 'Tu consumo de electricidad es alto. Cambia a focos LED, desconecta aparatos en standby y usa electrodomésticos eficientes.',
            impacto: 'Alto',
            color: 'yellow'
        });
    }
    // Si consumo de gas es mayor a 60 m³/mes
    if (datos.gas > 60) {
        recs.push({
            icono: '<img src="svg/fire.svg" width="28" height="28" alt="Gas">',
            titulo: 'Optimiza el uso de gas',
            texto: 'Considera usar una cocina de inducción o solar. Mantén tu calentador en buen estado.',
            impacto: 'Medio',
            color: 'orange'
        });
    }
};

/**
 * Agrega recomendaciones sobre transporte
 * Sugerencias para auto, transporte público y vuelos
 * @param {Object} datos - Datos del usuario
 * @param {Array} recs - Array de recomendaciones para agregar
 */
const agregarRecomendacionesTransporte = (datos, recs) => {
    // Si usa vehículo y recorre más de 600 km/mes
    if (datos.tipoVehiculo !== 'none' && datos.kmAuto > 600) {
        recs.push({
            icono: '<img src="svg/bicycle.svg" width="28" height="28" alt="Bicicleta">',
            titulo: 'Reduce el uso del vehículo',
            texto: 'Intenta compartir auto, usar transporte público, bicicleta o caminar para distancias cortas.',
            impacto: 'Alto',
            color: 'blue'
        });
    }
    // Si usa menos de 3 viajes de transporte público por semana
    if (datos.transportePublico < 3) {
        recs.push({
            icono: '<img src="svg/bus.svg" width="28" height="28" alt="Transporte">',
            titulo: 'Usa más el transporte público',
            texto: 'El Metropolitano y corredores complementarios tienen menor huella que vehículos privados.',
            impacto: 'Medio',
            color: 'blue'
        });
    }
    // Si realiza más de 3 vuelos por año
    if (datos.vuelos > 3) {
        recs.push({
            icono: '<img src="svg/airplane.svg" width="28" height="28" alt="Vuelos">',
            titulo: 'Limita los vuelos',
            texto: 'Los vuelos tienen un gran impacto. Considera videoconferencias o turismo local.',
            impacto: 'Alto',
            color: 'blue'
        });
    }
};

/**
 * Agrega recomendaciones sobre alimentación
 * Sugerencias según tipo de dieta, desperdicio y consumo local
 * @param {Object} datos - Datos del usuario
 * @param {Array} recs - Array de recomendaciones para agregar
 */
const agregarRecomendacionesAlimentos = (datos, recs) => {
    // Si tiene dieta con alto consumo de carne
    if (datos.dieta === 'high-meat') {
        recs.push({
            icono: '<img src="svg/salad.svg" width="28" height="28" alt="Alimentación">',
            titulo: 'Reduce el consumo de carne',
            texto: 'La producción de carne genera muchas emisiones. Intenta tener días sin carne o reduce las porciones.',
            impacto: 'Alto',
            color: 'red'
        });
    }
    // Si desperdicia más del 15% de comida
    if (datos.desperdicioComida > 15) {
        recs.push({
            icono: '<img src="svg/trash.svg" width="28" height="28" alt="Desperdicio">',
            titulo: 'Reduce el desperdicio de comida',
            texto: 'Planifica tus compras, almacena correctamente y aprovecha sobras.',
            impacto: 'Medio',
            color: 'red'
        });
    }
    // Si bajo consumo de alimentos locales
    if (datos.comidaLocal === 'low') {
        recs.push({
            icono: '<img src="svg/corn.svg" width="28" height="28" alt="Local">',
            titulo: 'Compra productos locales y de estación',
            texto: 'Los productos locales reducen las emisiones del transporte. Visita mercados locales y bioferias.',
            impacto: 'Medio',
            color: 'green'
        });
    }
};

/**
 * Agrega recomendaciones sobre consumo (ropa, electrónicos)
 * Sugerencias para reducir compras innecesarias
 * @param {Object} datos - Datos del usuario
 * @param {Array} recs - Array de recomendaciones para agregar
 */
const agregarRecomendacionesConsumo = (datos, recs) => {
    // Si compra mucha ropa (alto o muy alto)
    if (datos.ropa === 'high' || datos.ropa === 'very-high') {
        recs.push({
            icono: '<img src="svg/shirt.svg" width="28" height="28" alt="Ropa">',
            titulo: 'Reduce la compra de ropa nueva',
            texto: 'La moda rápida tiene gran impacto ambiental. Compra ropa de segunda mano o repara la que tienes.',
            impacto: 'Medio',
            color: 'purple'
        });
    }
    // Si compra muchos electrónicos (alto o muy alto)
    if (datos.electronicos === 'high' || datos.electronicos === 'very-high') {
        recs.push({
            icono: '<img src="svg/phone.svg" width="28" height="28" alt="Electrónicos">',
            titulo: 'Alarga la vida de tus dispositivos',
            texto: 'Repara en lugar de reemplazar. Compra productos reacondicionados cuando sea posible.',
            impacto: 'Medio',
            color: 'purple'
        });
    }
};

/**
 * Agrega recomendaciones sobre reciclaje
 * Sugiere nuevas prácticas de reciclaje que el usuario aún no realiza
 * @param {Object} reciclaje - Objeto con booleanos de actividades de reciclaje
 * @param {Array} recs - Array de recomendaciones para agregar
 */
const agregarRecomendacionesReciclaje = (reciclaje, recs) => {
    // Lista de recomendaciones de reciclaje posibles
    const recsReciclaje = [
        ['plastic', '<img src="svg/recycle.svg" width="28" height="28" alt="Reciclar">', 'Empieza a reciclar plástico', 'Separar el plástico puede ahorrar hasta 180 kg de CO₂ al año.'],
        ['paper', '<img src="svg/paper.svg" width="28" height="28" alt="Papel">', 'Recicla papel y cartón', 'El reciclaje de papel ahorra 230 kg de CO₂ anuales.'],
        ['compost', '<img src="svg/plant.svg" width="28" height="28" alt="Compost">', 'Comienza con el compostaje', 'El compost reduce hasta 200 kg de CO₂ al año.'],
        ['reusable', '<img src="svg/shopping.svg" width="28" height="28" alt="Reutilizable">', 'Usa bolsas y envases reutilizables', 'Evita plásticos de un solo uso. Lleva tu propia bolsa y botella.']
    ];

    // Agregar recomendación solo si no está realizando esa práctica
    recsReciclaje.forEach(([clave, icono, titulo, texto]) => {
        if (!reciclaje[clave]) {
            recs.push({ icono, titulo, texto, impacto: 'Alto', color: 'teal' });
        }
    });
};

/**
 * Renderiza todas las recomendaciones en la interfaz
 * Muestra máximo 8 recomendaciones con tarjetas visuales
 * @param {Array} recomendaciones - Array de objetos de recomendación
 */
const mostrarRecomendaciones = (recomendaciones) => {
    const contenedor = document.getElementById('recommendations');
    // Crear HTML con máximo 8 recomendaciones, con estilos según color
    contenedor.innerHTML = recomendaciones.slice(0, 8).map(rec => `
        <div class="flex items-start gap-4 p-5 bg-${rec.color}-50 rounded-lg border-l-4 border-${rec.color}-400">
            <span class="text-3xl flex-shrink-0">${rec.icono}</span>
            <div class="flex-1">
                <h4 class="font-semibold text-gray-800 mb-1">${rec.titulo}</h4>
                <p class="text-gray-700 text-sm">${rec.texto}</p>
                <span class="inline-block mt-2 text-xs font-semibold px-3 py-1 bg-white rounded-full text-${rec.color}-700">
                    Impacto: ${rec.impacto}
                </span>
            </div>
        </div>
    `).join('');
};

/**
 * GUARDAR EN BASE DE DATOS
 * Envía los resultados del cálculo a la API PHP para almacenarlos en la BD
 */

/**
 * Guarda los resultados de la huella de carbono en la base de datos
 * Valida que exista usuario logueado antes de guardar
 * Envia datos vía fetch POST a la API
 * @param {Object} emisiones - Emisiones por categoría en kg CO₂
 * @param {Object} porcentajes - Porcentajes por categoría
 * @param {number} emisionesTotales - Total de emisiones en kg CO₂
 */
async function guardarEnBD(emisiones, porcentajes, emisionesTotales) {
    // ========== PASO 1: OBTENER ID DEL USUARIO AUTENTICADO ==========
    const idUsuario = localStorage.getItem('id_usuario') || sessionStorage.getItem('id_usuario');

    // ========== PASO 2: VALIDAR QUE EXISTA USUARIO ==========
    if (!idUsuario) {
        console.error("❌ No hay usuario logueado. No se puede guardar la huella.");
        alert("Debes iniciar sesión para guardar tus resultados.");
        return;
    }

    // ========== PASO 3: OBTENER TEXTO LIMPIO DEL MENSAJE DE COMPARACIÓN ==========
    // Se extrae solo el texto sin SVG ni elementos HTML
    const comparacionLimpia = document.getElementById('comparison').textContent.trim();

    // ========== PASO 4: CONSTRUIR OBJETO DE DATOS PARA GUARDAR ==========
    const datosGuardar = {
        id_usuario: idUsuario,
        resultado_total: emisionesTotales,
        arboles_necesarios: Math.round(emisionesTotales / ABSORCION_ARBOL),
        comparacion: comparacionLimpia,  // Texto sin emojis para la BD
        energia_emision: emisiones.energia,
        energia_porcentaje: porcentajes.energia,
        transporte_emision: emisiones.transporte,
        transporte_porcentaje: porcentajes.transporte,
        alimentacion_emision: emisiones.alimentos,
        alimentacion_porcentaje: porcentajes.alimentos,
        consumo_emision: emisiones.consumo,
        consumo_porcentaje: porcentajes.consumo
    };

    console.log('Guardando en BD:', datosGuardar);
    console.log('Texto limpio para BD:', comparacionLimpia);

    // ========== PASO 5: ENVIAR DATOS AL SERVIDOR ==========
    try {
        const response = await fetch('api/guardar-huella.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosGuardar)
        });

        const resultado = await response.json();
        console.log('Respuesta:', resultado);

        // ========== PASO 6: VALIDAR RESPUESTA DEL SERVIDOR ==========
        if (resultado.success) {
            console.log('Huella guardada exitosamente, ID:', resultado.id_calculo);
        } else {
            console.error('Error al guardar:', resultado.error);
        }
    } catch (error) {
        console.error('Error de conexión:', error);
    }
}
