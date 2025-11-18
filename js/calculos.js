// Factores de emisión ajustados para Perú
const FACTORES = {
    electricidad: 0.18,
    gas: 2.0,
    agua: 0.35,
    vehiculo: {
        none: 0,
        motorcycle: 0.06,
        small: 0.12,
        medium: 0.15,
        large: 0.20,
        diesel: 0.17
    },
    transportePublico: 0.05,
    vuelo: 250,
    dieta: {
        'high-meat': 2500,
        'medium-meat': 1900,
        'low-meat': 1500,
        'pescatarian': 1200,
        'vegetarian': 1000,
        'vegan': 800
    },
    ropa: {
        low: 120,
        medium: 350,
        high: 600,
        'very-high': 900
    },
    electronicos: {
        low: 100,
        medium: 250,
        high: 450,
        'very-high': 700
    },
    streaming: 55,
    reciclaje: {
        plastic: 180,
        paper: 230,
        glass: 80,
        metal: 160,
        electronics: 150,
        textiles: 120,
        compost: 200,
        reusable: 90
    }
};

const PROMEDIO_EMISIONES_PERU = 2000;
const ABSORCION_ARBOL = 21;
const DESCUENTOS_LOCAL = {
    'low': 1.0,
    'medium': 0.90,
    'high': 0.80,
    'very-high': 0.70
};

// Funciones utilitarias
const obtenerValorInput = (id, esCheckbox = false) => {
    const elemento = document.getElementById(id);
    return esCheckbox ? elemento.checked : (parseFloat(elemento.value) || 0);
};

const actualizarElemento = (id, valor) => {
    document.getElementById(id).textContent = valor;
};

const actualizarBarra = (id, emisiones, porcentaje) => {
    actualizarElemento(id, `${emisiones.toLocaleString()} kg`);
    document.getElementById(`${id}Width`).style.width = `${porcentaje}%`;
};

// Calcular emisiones por categoría
const calcularEnergia = (electricidad, gas, agua) => {
    return Math.round(
        (electricidad * FACTORES.electricidad + 
         gas * FACTORES.gas + 
         agua * FACTORES.agua) * 12
    );
};

const calcularTransporte = (tipoVehiculo, kmAuto, transportePublico, vuelos) => {
    return Math.round(
        kmAuto * FACTORES.vehiculo[tipoVehiculo] * 12 +
        transportePublico * 20 * FACTORES.transportePublico * 52 +
        vuelos * FACTORES.vuelo
    );
};

const calcularAlimentos = (dieta, desperdicioComida, comidaLocal) => {
    let emisiones = FACTORES.dieta[dieta];
    emisiones *= (1 + desperdicioComida / 100);
    emisiones *= DESCUENTOS_LOCAL[comidaLocal];
    return Math.round(emisiones);
};

const calcularConsumo = (ropa, electronicos, streaming) => {
    return Math.round(
        FACTORES.ropa[ropa] +
        FACTORES.electronicos[electronicos] +
        streaming * FACTORES.streaming
    );
};

const calcularAhorrosReciclaje = (datosReciclaje) => {
    const materiales = ['plastic', 'paper', 'glass', 'metal', 'electronics', 'textiles', 'compost', 'reusable'];
    return Math.round(
        materiales.reduce((total, material) => 
            total + (datosReciclaje[material] ? FACTORES.reciclaje[material] : 0), 0
        )
    );
};

// Función principal de cálculo
function calculateCarbon() {
    // Recolectar datos de entrada
    const datos = {
        electricidad: obtenerValorInput('electricity'),
        gas: obtenerValorInput('gas'),
        agua: obtenerValorInput('water'),
        tipoVehiculo: document.getElementById('vehicleType').value,
        kmAuto: obtenerValorInput('carKm'),
        transportePublico: obtenerValorInput('publicTransport'),
        vuelos: obtenerValorInput('flights'),
        dieta: document.getElementById('diet').value,
        desperdicioComida: obtenerValorInput('foodWaste'),
        comidaLocal: document.getElementById('localFood').value,
        ropa: document.getElementById('clothing').value,
        electronicos: document.getElementById('electronics').value,
        streaming: obtenerValorInput('streaming'),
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

    // Calcular emisiones
    const emisiones = {
        energia: calcularEnergia(datos.electricidad, datos.gas, datos.agua),
        transporte: calcularTransporte(datos.tipoVehiculo, datos.kmAuto, datos.transportePublico, datos.vuelos),
        alimentos: calcularAlimentos(datos.dieta, datos.desperdicioComida, datos.comidaLocal),
        consumo: calcularConsumo(datos.ropa, datos.electronicos, datos.streaming)
    };

    const ahorrosReciclaje = calcularAhorrosReciclaje(datos.reciclaje);
    const totalAntesReciclaje = Object.values(emisiones).reduce((suma, val) => suma + val, 0);
    const emisionesTotales = Math.max(0, totalAntesReciclaje - ahorrosReciclaje);

    // Calcular porcentajes
    const porcentajes = Object.keys(emisiones).reduce((acc, clave) => {
        acc[clave] = Math.round((emisiones[clave] / totalAntesReciclaje) * 100);
        return acc;
    }, {});

    // Actualizar interfaz de usuario
    mostrarResultados(emisiones, ahorrosReciclaje, emisionesTotales, porcentajes);
    mostrarComparacion(emisionesTotales);
    mostrarEquivalencia(emisionesTotales);
    generarRecomendaciones({ ...datos, emisiones, ahorrosReciclaje });

    // Mostrar sección de resultados
    const elementoResultados = document.getElementById('results');
    elementoResultados.classList.remove('hidden');
    elementoResultados.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Funciones de visualización
const mostrarResultados = (emisiones, ahorros, total, porcentajes) => {
    actualizarElemento('totalEmissions', total.toLocaleString());
    actualizarElemento('energyEmissions', emisiones.energia.toLocaleString());
    actualizarElemento('transportEmissions', emisiones.transporte.toLocaleString());
    actualizarElemento('foodEmissions', emisiones.alimentos.toLocaleString());
    actualizarElemento('consumptionEmissions', emisiones.consumo.toLocaleString());
    actualizarElemento('recyclingSavings', ahorros.toLocaleString());

    actualizarElemento('energyPercent', porcentajes.energia);
    actualizarElemento('transportPercent', porcentajes.transporte);
    actualizarElemento('foodPercent', porcentajes.alimentos);
    actualizarElemento('consumptionPercent', porcentajes.consumo);

    actualizarBarra('energyBar', emisiones.energia, porcentajes.energia);
    actualizarBarra('transportBar', emisiones.transporte, porcentajes.transporte);
    actualizarBarra('foodBar', emisiones.alimentos, porcentajes.alimentos);
    actualizarBarra('consumptionBar', emisiones.consumo, porcentajes.consumo);
};

const mostrarComparacion = (total) => {
    const proporcion = total / PROMEDIO_EMISIONES_PERU;
    const comparaciones = [
        [0.7, '🌟 ¡Excelente! Estás muy por debajo del promedio peruano'],
        [1.0, '👍 Estás por debajo del promedio peruano'],
        [1.3, '⚠️ Estás ligeramente por encima del promedio peruano'],
        [Infinity, '🔴 Tu huella es significativamente mayor al promedio peruano']
    ];
    
    const mensaje = comparaciones.find(([umbral]) => proporcion < umbral)[1];
    actualizarElemento('comparison', mensaje);
};

const mostrarEquivalencia = (total) => {
    const arbolesNecesarios = Math.round(total / ABSORCION_ARBOL);
    actualizarElemento('equivalence', `${arbolesNecesarios} árboles para absorber estas emisiones anuales`);
};

// Generación de recomendaciones
function generarRecomendaciones(datos) {
    const recomendaciones = [];
    const { emisiones, reciclaje } = datos;

    // Recomendación prioritaria
    const categorias = [
        { nombre: 'energía', valor: emisiones.energia },
        { nombre: 'transporte', valor: emisiones.transporte },
        { nombre: 'alimentación', valor: emisiones.alimentos },
        { nombre: 'consumo', valor: emisiones.consumo }
    ].sort((a, b) => b.valor - a.valor);

    if (categorias[0].valor > 800) {
        recomendaciones.push({
            icono: '🎯',
            titulo: `Prioridad: Reduce emisiones de ${categorias[0].nombre}`,
            texto: `Esta categoría representa tu mayor impacto (${categorias[0].valor} kg CO₂/año). Enfócate aquí para resultados rápidos.`,
            impacto: 'Crítico',
            color: 'red'
        });
    }

    // Refuerzo positivo por reciclaje
    const conteoReciclaje = Object.values(reciclaje).filter(Boolean).length;
    if (conteoReciclaje >= 5) {
        recomendaciones.push({
            icono: '🌟',
            titulo: '¡Excelente trabajo reciclando!',
            texto: `Estás reciclando ${conteoReciclaje} tipos de materiales. Sigue así y motiva a otros a hacer lo mismo.`,
            impacto: 'Positivo',
            color: 'green'
        });
    }

    // Recomendaciones específicas
    agregarRecomendacionesEnergia(datos, recomendaciones);
    agregarRecomendacionesTransporte(datos, recomendaciones);
    agregarRecomendacionesAlimentos(datos, recomendaciones);
    agregarRecomendacionesConsumo(datos, recomendaciones);
    agregarRecomendacionesReciclaje(reciclaje, recomendaciones);

    mostrarRecomendaciones(recomendaciones);
}

const agregarRecomendacionesEnergia = (datos, recs) => {
    if (datos.electricidad > 350) {
        recs.push({
            icono: '💡',
            titulo: 'Reduce tu consumo eléctrico',
            texto: 'Tu consumo de electricidad es alto. Cambia a focos LED, desconecta aparatos en standby y usa electrodomésticos eficientes.',
            impacto: 'Alto',
            color: 'yellow'
        });
    }
    if (datos.gas > 60) {
        recs.push({
            icono: '🔥',
            titulo: 'Optimiza el uso de gas',
            texto: 'Considera usar una cocina de inducción o solar. Mantén tu calentador en buen estado.',
            impacto: 'Medio',
            color: 'orange'
        });
    }
};

const agregarRecomendacionesTransporte = (datos, recs) => {
    if (datos.tipoVehiculo !== 'none' && datos.kmAuto > 600) {
        recs.push({
            icono: '🚲',
            titulo: 'Reduce el uso del vehículo',
            texto: 'Intenta compartir auto, usar transporte público, bicicleta o caminar para distancias cortas.',
            impacto: 'Alto',
            color: 'blue'
        });
    }
    if (datos.transportePublico < 3) {
        recs.push({
            icono: '🚌',
            titulo: 'Usa más el transporte público',
            texto: 'El Metropolitano y corredores complementarios tienen menor huella que vehículos privados.',
            impacto: 'Medio',
            color: 'blue'
        });
    }
    if (datos.vuelos > 3) {
        recs.push({
            icono: '✈️',
            titulo: 'Limita los vuelos',
            texto: 'Los vuelos tienen un gran impacto. Considera videoconferencias o turismo local.',
            impacto: 'Alto',
            color: 'blue'
        });
    }
};

const agregarRecomendacionesAlimentos = (datos, recs) => {
    if (datos.dieta === 'high-meat') {
        recs.push({
            icono: '🥗',
            titulo: 'Reduce el consumo de carne',
            texto: 'La producción de carne genera muchas emisiones. Intenta tener días sin carne o reduce las porciones.',
            impacto: 'Alto',
            color: 'red'
        });
    }
    if (datos.desperdicioComida > 15) {
        recs.push({
            icono: '🗑️',
            titulo: 'Reduce el desperdicio de comida',
            texto: 'Planifica tus compras, almacena correctamente y aprovecha sobras.',
            impacto: 'Medio',
            color: 'red'
        });
    }
    if (datos.comidaLocal === 'low') {
        recs.push({
            icono: '🌽',
            titulo: 'Compra productos locales y de estación',
            texto: 'Los productos locales reducen las emisiones del transporte. Visita mercados locales y bioferias.',
            impacto: 'Medio',
            color: 'green'
        });
    }
};

const agregarRecomendacionesConsumo = (datos, recs) => {
    if (datos.ropa === 'high' || datos.ropa === 'very-high') {
        recs.push({
            icono: '👕',
            titulo: 'Reduce la compra de ropa nueva',
            texto: 'La moda rápida tiene gran impacto ambiental. Compra ropa de segunda mano o repara la que tienes.',
            impacto: 'Medio',
            color: 'purple'
        });
    }
    if (datos.electronicos === 'high' || datos.electronicos === 'very-high') {
        recs.push({
            icono: '📱',
            titulo: 'Alarga la vida de tus dispositivos',
            texto: 'Repara en lugar de reemplazar. Compra productos reacondicionados cuando sea posible.',
            impacto: 'Medio',
            color: 'purple'
        });
    }
};

const agregarRecomendacionesReciclaje = (reciclaje, recs) => {
    const recsReciclaje = [
        ['plastic', '♻️', 'Empieza a reciclar plástico', 'Separar el plástico puede ahorrar hasta 180 kg de CO₂ al año.'],
        ['paper', '📄', 'Recicla papel y cartón', 'El reciclaje de papel ahorra 230 kg de CO₂ anuales.'],
        ['compost', '🌱', 'Comienza con el compostaje', 'El compost reduce hasta 200 kg de CO₂ al año.'],
        ['reusable', '🛍️', 'Usa bolsas y envases reutilizables', 'Evita plásticos de un solo uso. Lleva tu propia bolsa y botella.']
    ];

    recsReciclaje.forEach(([clave, icono, titulo, texto]) => {
        if (!reciclaje[clave]) {
            recs.push({ icono, titulo, texto, impacto: 'Alto', color: 'teal' });
        }
    });
};

const mostrarRecomendaciones = (recomendaciones) => {
    const contenedor = document.getElementById('recommendations');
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