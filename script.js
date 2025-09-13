// --- Datos del Juego ---
let materias = [
    { nombre: 'Física', preguntas: 5 },
    { nombre: 'Química', preguntas: 5 },
    { nombre: 'Matemáticas', preguntas: 5 },
    { nombre: 'Filosofía', preguntas: 5 },
    { nombre: 'Español', preguntas: 5 },
    { nombre: 'Sociales', preguntas: 5 },
    { nombre: 'Inglés', preguntas: 5 },
    { nombre: 'Biología', preguntas: 5 },
    { nombre: 'Artística', preguntas: 5 },
    { nombre: 'Ética', preguntas: 5 },
    { nombre: 'Ed. Física', preguntas: 5 },
    { nombre: 'Religión', preguntas: 5 },
    { nombre: 'Tecnología', preguntas: 5 },
    { nombre: 'Economía', preguntas: 5 }
];

let equipos = [
    { id: 1, nombre: 'Grado 11-01', puntos: 0, respuestasCorrectas: 0 },
    { id: 2, nombre: 'Grado 11-02', puntos: 0, respuestasCorrectas: 0 },
    { id: 3, nombre: 'Grado 11-03', puntos: 0, respuestasCorrectas: 0 },
    { id: 4, nombre: 'Grado 11-04', puntos: 0, respuestasCorrectas: 0 }
];
let turnoActual = null;
let asignaturaActual = '';
let preguntasTotales = 0; // Contador de preguntas totales del concurso
let preguntasCorrectas = 0; // Contador de preguntas correctas
let preguntasIncorrectas = 0; // Contador de preguntas incorrectas

// --- Referencias a elementos del DOM ---
const asignaturaElegidaEl = document.getElementById('asignatura-elegida');
const btnGirar = document.getElementById('btn-girar');
const marcadoresEl = document.getElementById('marcadores');
const turnosBotonesEl = document.getElementById('turnos-botones');
const turnoActualEl = document.getElementById('turno-actual');
const btnCorrecta = document.getElementById('btn-correcta');
const btnIncorrecta = document.getElementById('btn-incorrecta');
const historialListEl = document.getElementById('historial-list');
const asigPreguntaEl = document.getElementById('asig-pregunta');
const rankingEquiposEl = document.getElementById('ranking-equipos');
const materiasDisponiblesEl = document.getElementById('materias-disponibles');
const preguntasTotalesEl = document.getElementById('preguntas-totales');
const preguntasCorrectasEl = document.getElementById('preguntas-correctas');
const preguntasIncorrectasEl = document.getElementById('preguntas-incorrectas');

// Elementos del modal
const modalRuleta = document.getElementById('modal-ruleta');
const resultadoRuletaEl = document.getElementById('asignatura-elegida');
const asignaturaCentroEl = document.getElementById('asignatura-centro');

// Elementos del modal de alerta
const modalAlerta = document.getElementById('modal-alerta');
const modalAlertaIcono = document.getElementById('modal-alerta-icono');
const modalAlertaTitulo = document.getElementById('modal-alerta-titulo');
const modalAlertaMensaje = document.getElementById('modal-alerta-mensaje');
const modalAlertaBoton = document.getElementById('modal-alerta-boton');
const modalAlertaContenido = document.querySelector('.modal-alerta-contenido');

// --- Sistema de Audio ---
let audioContext;
let sonidoGiro;
let sonidoFinalizacion;
let volumenGlobal = 0.5;

// Inicializar el contexto de audio
function inicializarAudio() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        crearSonidos();
    } catch (error) {
        console.log('Audio no disponible:', error);
    }
}

// Crear sonidos sintéticos
function crearSonidos() {
    // Sonido de giro (tick rápido)
    sonidoGiro = () => {
        if (!audioContext) return;
        
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.3 * volumenGlobal, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    };

    // Sonido de finalización (fanfarria)
    sonidoFinalizacion = () => {
        if (!audioContext) return;
        
        // Crear acorde de finalización
        const frecuencias = [523.25, 659.25, 783.99]; // Do, Mi, Sol
        const duracion = 1.5;
        
        frecuencias.forEach((freq, index) => {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(freq, audioContext.currentTime + index * 0.1);
            
            gainNode.gain.setValueAtTime(0, audioContext.currentTime + index * 0.1);
            gainNode.gain.linearRampToValueAtTime(0.2 * volumenGlobal, audioContext.currentTime + index * 0.1 + 0.1);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duracion);
            
            oscillator.start(audioContext.currentTime + index * 0.1);
            oscillator.stop(audioContext.currentTime + duracion);
        });
    };
}

// Funciones para reproducir sonidos
function reproducirSonidoGiro() {
    if (sonidoGiro) {
        sonidoGiro();
    }
}

function reproducirSonidoFinalizacion() {
    if (sonidoFinalizacion) {
        sonidoFinalizacion();
    }
}

// --- Funciones del Juego ---

// Función para actualizar todos los contadores de preguntas
function actualizarContadorPreguntas() {
    if (preguntasTotalesEl) {
        preguntasTotalesEl.textContent = preguntasTotales;
    }
    if (preguntasCorrectasEl) {
        preguntasCorrectasEl.textContent = preguntasCorrectas;
    }
    if (preguntasIncorrectasEl) {
        preguntasIncorrectasEl.textContent = preguntasIncorrectas;
    }
}

// Función para mantener botones de turno siempre habilitados
function actualizarEstadoBotonesTurno() {
    document.querySelectorAll('#turnos-botones button').forEach(btn => {
        // NUNCA deshabilitar los botones - siempre mantenerlos habilitados
        btn.disabled = false;
    });
}

async function obtenerEquiposDesdeAPI() {
    try {
        const response = await fetch('api/get_data.php');
        
        // Verificar si la respuesta es válida
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const text = await response.text();
        console.log('Respuesta de la API:', text);
        
        // Verificar si es JSON válido
        if (text.trim().startsWith('<')) {
            throw new Error('La API devolvió HTML en lugar de JSON');
        }
        
        const data = JSON.parse(text);
        
        // Actualizar solo los puntos desde la base de datos, mantener el resto
        data.forEach(equipoDB => {
            const equipoLocal = equipos.find(e => e.id === parseInt(equipoDB.id));
            if (equipoLocal) {
                equipoLocal.puntos = parseInt(equipoDB.puntos);
            }
        });

        renderizarUI();
    } catch (error) {
        console.error('Error al obtener los equipos:', error);
        console.log('Usando equipos locales...');
        // Si hay error, usar los equipos locales
        renderizarUI();
    }
}

function renderizarUI() {
    // Tablero de posiciones (ordenados de mayor a menor)
    rankingEquiposEl.innerHTML = '';
    const equiposOrdenados = [...equipos].sort((a, b) => b.puntos - a.puntos);
    equiposOrdenados.forEach((equipo, index) => {
        const rankingDiv = document.createElement('div');
        rankingDiv.classList.add('ranking-item');
        const posicion = index + 1;
        const emoji = posicion === 1 ? '🥇' : posicion === 2 ? '🥈' : posicion === 3 ? '🥉' : '🏅';
        rankingDiv.innerHTML = `
            <div class="posicion-info">
                <span class="posicion">${emoji} ${posicion}°</span>
                <span class="nombre-equipo">${equipo.nombre}</span>
            </div>
            <div class="estadisticas">
                <span class="respuestas">${equipo.respuestasCorrectas} correctas</span>
                <span class="puntos">${equipo.puntos} pts</span>
            </div>
        `;
        rankingEquiposEl.appendChild(rankingDiv);
    });

    // Materias disponibles
    renderizarMaterias();

    // Solo crear botones de turno si no existen
    if (turnosBotonesEl.children.length === 0) {
        console.log('Creando botones de turno...');
        equipos.forEach((equipo, index) => {
            const btnTurno = document.createElement('button');
            btnTurno.className = 'btn-grado';
            btnTurno.innerHTML = `<div class="grado-texto">Grado</div><div class="grado-numero">${equipo.nombre.split(' ')[1]}</div>`;
            btnTurno.dataset.equipoId = equipo.id;
            // NUNCA deshabilitar los botones - siempre mantenerlos habilitados
            btnTurno.disabled = false;
            console.log('Botón creado para equipo:', equipo.nombre, 'ID:', equipo.id);
            turnosBotonesEl.appendChild(btnTurno);

            btnTurno.addEventListener('click', (event) => {
                console.log('Botón clickeado:', event.target);
                console.log('Dataset equipoId:', event.target.dataset.equipoId);
                
                // Buscar el botón padre si el click fue en un elemento hijo
                let boton = event.target;
                while (boton && !boton.dataset.equipoId) {
                    boton = boton.parentElement;
                }
                
                console.log('Botón encontrado:', boton);
                console.log('Dataset equipoId del botón:', boton.dataset.equipoId);
                
                const id = parseInt(boton.dataset.equipoId);
                console.log('ID parseado:', id);
                const equipoSeleccionado = equipos.find(equipo => equipo.id === id);
                console.log('Equipo encontrado:', equipoSeleccionado);
                
                if (equipoSeleccionado) {
                    turnoActual = equipoSeleccionado.id;
                    turnoActualEl.textContent = equipoSeleccionado.nombre;
                    console.log('Turno actual asignado:', turnoActual);
                    mostrarAlerta('success', '¡Turno Asignado!', `¡${equipoSeleccionado.nombre} ha ganado el turno!`);
                    // Mantener botones siempre habilitados
                    actualizarEstadoBotonesTurno();
                } else {
                    console.error('No se encontró el equipo con ID:', id);
                }
            });
        });
    }
}

function renderizarMaterias() {
    materiasDisponiblesEl.innerHTML = '';
    if (materias.length === 0) {
        materiasDisponiblesEl.innerHTML = '<p style="text-align: center; color: #666;">¡Todas las materias agotadas!</p>';
        return;
    }
    
    // Crear tabla de materias
    const tabla = document.createElement('table');
    tabla.classList.add('tabla-materias');
    
    // Encabezado de la tabla
    const encabezado = document.createElement('thead');
    encabezado.innerHTML = `
        <tr>
            <th>Materia</th>
            <th>Preguntas</th>
            <th>Estado</th>
        </tr>
    `;
    tabla.appendChild(encabezado);
    
    // Cuerpo de la tabla
    const cuerpo = document.createElement('tbody');
    materias.forEach(materia => {
        const fila = document.createElement('tr');
        const colorEstado = materia.preguntas === 5 ? '#4CAF50' : 
                           materia.preguntas >= 3 ? '#FF9800' : '#F44336';
        const textoEstado = materia.preguntas === 5 ? 'Completa' : 
                           materia.preguntas >= 3 ? 'Disponible' : 'Pocas';
        
        fila.innerHTML = `
            <td class="materia-nombre">${materia.nombre}</td>
            <td class="materia-preguntas">${materia.preguntas}/5</td>
            <td class="materia-estado" style="color: ${colorEstado};">${textoEstado}</td>
        `;
        cuerpo.appendChild(fila);
    });
    
    tabla.appendChild(cuerpo);
    materiasDisponiblesEl.appendChild(tabla);
}

btnGirar.addEventListener('click', () => {
    if (btnGirar.textContent !== '🎲 GIRAR RULETA') return;

    turnoActual = null;
    turnoActualEl.textContent = '--';
    equipos.forEach(equipo => equipo.penalizado = false);
    renderizarUI();

    // Mostrar el modal
    mostrarModal();

    btnGirar.textContent = '🎲 GIRANDO...';
    btnGirar.disabled = true;

    // Activar efectos visuales espectaculares
    const ruletaEl = document.getElementById('ruleta');
    
    if (ruletaEl) {
        ruletaEl.classList.add('girando');
    }

    let vueltas = 0;
    const totalVueltas = 50; // Mucho más tiempo para mayor dramatismo
    
    function girarRuleta() {
        if (vueltas >= totalVueltas) {
            // Finalizar el giro
            if (materias.length > 0) {
                const indiceAleatorio = Math.floor(Math.random() * materias.length);
                const materiaSeleccionada = materias[indiceAleatorio];
                asignaturaActual = materiaSeleccionada.nombre;
                asigPreguntaEl.textContent = `${materiaSeleccionada.nombre} (${materiaSeleccionada.preguntas} preguntas restantes)`;
                resultadoRuletaEl.textContent = `¡${materiaSeleccionada.nombre} seleccionada!`;
                asignaturaCentroEl.textContent = materiaSeleccionada.nombre;
            }
            
            // Reproducir sonido de finalización
            reproducirSonidoFinalizacion();
            
            // Desactivar efectos visuales con un pequeño delay para el efecto final
            setTimeout(() => {
                if (ruletaEl) {
                    ruletaEl.classList.remove('girando');
                }
            }, 1000);
            
            // Mostrar resultado por 5 segundos y luego cerrar modal
            setTimeout(() => {
                cerrarModal();
                btnGirar.textContent = '🎲 GIRAR RULETA';
                btnGirar.disabled = false;
                
                // Asegurar que los botones de turno estén habilitados después del giro
                actualizarEstadoBotonesTurno();
            }, 5000);
            return;
        }

        // Cambiar asignatura
        if (materias.length > 0) {
            const indiceAleatorio = Math.floor(Math.random() * materias.length);
            const materiaAleatoria = materias[indiceAleatorio];
            resultadoRuletaEl.textContent = `${materiaAleatoria.nombre} (${materiaAleatoria.preguntas} preguntas)`;
            asignaturaCentroEl.textContent = materiaAleatoria.nombre;
            vueltas++;
        } else {
            resultadoRuletaEl.textContent = "¡Todas las materias agotadas!";
            asignaturaCentroEl.textContent = "¡AGOTADO!";
            clearInterval(intervalo);
            btnGirar.textContent = '🎲 GIRAR RULETA';
            btnGirar.disabled = false;
            cerrarModal();
            mostrarAlerta('info', '¡Juego Completado!', '¡Todas las materias han sido agotadas! El juego ha terminado.');
            return;
        }

        // Reproducir sonido de giro
        if (vueltas % 4 === 0) {
            reproducirSonidoGiro();
        }

        // Calcular velocidad con desaceleración realista
        let velocidad = 40; // Velocidad inicial muy rápida
        if (vueltas > totalVueltas * 0.85) {
            velocidad = 300; // Muy lento al final
        } else if (vueltas > totalVueltas * 0.7) {
            velocidad = 200; // Lento
        } else if (vueltas > totalVueltas * 0.5) {
            velocidad = 120; // Velocidad media
        } else if (vueltas > totalVueltas * 0.3) {
            velocidad = 80; // Velocidad media-alta
        }

        // Continuar con el siguiente giro
        setTimeout(girarRuleta, velocidad);
    }
    
    // Iniciar el giro
    girarRuleta();
});

async function registrarRespuesta(correcta) {
    if (turnoActual === null) {
        mostrarAlerta('warning', '¡Atención!', 'Debes asignar un turno a un equipo primero.');
        return;
    }

    if (!asignaturaActual) {
        mostrarAlerta('warning', '¡Atención!', 'Debes girar la ruleta primero para seleccionar una materia.');
        return;
    }

    const equipo = equipos.find(e => e.id === turnoActual);
    const puntosObtenidos = correcta ? 5 : 0;
    const resultado = correcta ? 'Correcta' : 'Incorrecta';
    
    // Incrementar contadores de preguntas
    preguntasTotales++;
    if (correcta) {
        preguntasCorrectas++;
    } else {
        preguntasIncorrectas++;
    }
    actualizarContadorPreguntas();
    
    // Actualizar estadísticas del equipo
    if (correcta) {
        equipo.respuestasCorrectas++;
        equipo.puntos += 5; // Añadir 5 puntos por respuesta correcta
    }

    // Reducir el número de preguntas de la materia
    const materiaIndex = materias.findIndex(m => m.nombre === asignaturaActual);
    if (materiaIndex !== -1) {
        materias[materiaIndex].preguntas--;
        
        // Si se agotaron las preguntas, eliminar la materia
        if (materias[materiaIndex].preguntas <= 0) {
            materias.splice(materiaIndex, 1);
            mostrarAlerta('info', '¡Materia Agotada!', `¡Se agotaron todas las preguntas de ${asignaturaActual}!`);
        }
    }

    const dataToSend = {
        id_equipo: equipo.id,
        puntos_obtenidos: puntosObtenidos,
        asignatura: asignaturaActual,
        es_correcta: correcta ? 1 : 0
    };

    try {
        const response = await fetch('api/update_score.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dataToSend)
        });
        
        const text = await response.text();
        console.log('Respuesta de update_score:', text);
        
        // Verificar si es JSON válido
        if (text.trim().startsWith('<')) {
            throw new Error('La API devolvió HTML en lugar de JSON');
        }
        
        const result = JSON.parse(text);

        if (result.success) {
            // Actualizar solo el ranking localmente sin llamar a la API
            renderizarUI();
            if (correcta) {
                mostrarAlerta('success', '¡Respuesta Correcta!', `${equipo.nombre} obtuvo ${puntosObtenidos} puntos por su respuesta correcta.`);
            }
        } else {
            console.error('Error al registrar la respuesta:', result.error);
            mostrarAlerta('error', '¡Error!', 'Hubo un problema al registrar la respuesta. Inténtalo de nuevo.');
        }

    } catch (error) {
        console.error('Error de conexión con la API:', error);
        console.log('Continuando con datos locales...');
        // Continuar con el flujo local aunque falle la API
        renderizarUI();
        if (correcta) {
            mostrarAlerta('success', '¡Respuesta Correcta!', `${equipo.nombre} obtuvo ${puntosObtenidos} puntos por su respuesta correcta.`);
        }
    }
    
    if (!correcta) {
        const penalizado = equipos.find(e => e.id === turnoActual);
        penalizado.penalizado = true;
        mostrarAlerta('warning', '¡Penalización!', `${equipo.nombre} pierde el siguiente turno por una respuesta incorrecta.`);
    }

    const historialItem = document.createElement('li');
    historialItem.textContent = `${equipo.nombre} respondió sobre ${asignaturaActual}: ${resultado} (+${puntosObtenidos} pts)`;
    historialListEl.prepend(historialItem);
    
    // Actualizar la visualización de materias
    renderizarMaterias();
    
    // Resetear turno y habilitar botones para el siguiente turno
    turnoActual = null;
    turnoActualEl.textContent = '--';
    
    // Actualizar el estado de los botones de turno
    actualizarEstadoBotonesTurno();
}

btnCorrecta.addEventListener('click', () => registrarRespuesta(true));
btnIncorrecta.addEventListener('click', () => registrarRespuesta(false));

// Inicializar todo cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    obtenerEquiposDesdeAPI();
    inicializarAudio();
    
    // Añadir control de volumen
    crearControlVolumen();
    
    // Inicializar contador de preguntas
    actualizarContadorPreguntas();
});

// Crear control de volumen
function crearControlVolumen() {
    const controlVolumen = document.createElement('div');
    controlVolumen.innerHTML = `
        <div style="position: fixed; top: 20px; right: 20px; background: rgba(0,0,0,0.7); color: white; padding: 10px; border-radius: 10px; z-index: 1000;">
            <label for="volumen" style="display: block; margin-bottom: 5px; font-size: 12px;">🔊 Volumen:</label>
            <input type="range" id="volumen" min="0" max="1" step="0.1" value="0.5" style="width: 100px;">
        </div>
    `;
    document.body.appendChild(controlVolumen);
    
    const sliderVolumen = document.getElementById('volumen');
    sliderVolumen.addEventListener('input', (e) => {
        volumenGlobal = parseFloat(e.target.value);
    });
}

// Funciones para el modal
function mostrarModal() {
    if (modalRuleta) {
        modalRuleta.classList.add('mostrar');
        resultadoRuletaEl.textContent = '¡Girando la ruleta!';
        asignaturaCentroEl.textContent = '¡GIRANDO!';
    }
}

function cerrarModal() {
    if (modalRuleta) {
        modalRuleta.classList.remove('mostrar');
    }
}

// Cerrar modal al hacer clic fuera de él
if (modalRuleta) {
    modalRuleta.addEventListener('click', (e) => {
        if (e.target === modalRuleta) {
            cerrarModal();
        }
    });
}

// Funciones para el sistema de modales de alerta
function mostrarAlerta(tipo, titulo, mensaje, callback = null) {
    if (!modalAlerta) return;
    
    // Configurar el tipo de alerta
    modalAlertaContenido.className = 'modal-alerta-contenido';
    modalAlertaContenido.classList.add(tipo);
    
    // Configurar iconos según el tipo
    const iconos = {
        success: '🎉',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    
    modalAlertaIcono.textContent = iconos[tipo] || 'ℹ️';
    modalAlertaTitulo.textContent = titulo;
    modalAlertaMensaje.textContent = mensaje;
    
    // Mostrar el modal
    modalAlerta.classList.add('mostrar');
    
    // Configurar el botón
    modalAlertaBoton.onclick = () => {
        cerrarAlerta();
        if (callback) callback();
    };
    
    // Cerrar al hacer clic fuera del modal
    modalAlerta.onclick = (e) => {
        if (e.target === modalAlerta) {
            cerrarAlerta();
            if (callback) callback();
        }
    };
}

function cerrarAlerta() {
    if (modalAlerta) {
        modalAlerta.classList.remove('mostrar');
    }
}

// Función para reemplazar alert() de JavaScript
function alertaPersonalizada(mensaje, tipo = 'info') {
    const configuraciones = {
        success: {
            titulo: '¡Éxito!',
            mensaje: mensaje
        },
        error: {
            titulo: '¡Error!',
            mensaje: mensaje
        },
        warning: {
            titulo: '¡Atención!',
            mensaje: mensaje
        },
        info: {
            titulo: 'Información',
            mensaje: mensaje
        }
    };
    
    const config = configuraciones[tipo] || configuraciones.info;
    mostrarAlerta(tipo, config.titulo, config.mensaje);
}