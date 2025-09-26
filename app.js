// Datos de la aplicación
const appData = {
  instruments: [
    {
      name: "Basic Synth",
      displayName: "Sintetizador Básico",
      type: "Synth",
      color: "#FF6B6B",
      description: "Sintetizador de onda senoidal simple"
    },
    {
      name: "Mono Synth",
      displayName: "Mono Sintetizador", 
      type: "MonoSynth",
      color: "#4ECDC4",
      description: "Sintetizador monofónico con filtro"
    },
    {
      name: "FM Synth",
      displayName: "FM Sintetizador",
      type: "FMSynth",
      color: "#45B7D1",
      description: "Sintetizador de modulación de frecuencia"
    },
    {
      name: "AM Synth",
      displayName: "AM Sintetizador",
      type: "AMSynth",
      color: "#96CEB4",
      description: "Sintetizador de modulación de amplitud"
    },
    {
      name: "Poly Synth",
      displayName: "Poli Sintetizador",
      type: "PolySynth",
      color: "#FFEAA7",
      description: "Sintetizador polifónico"
    },
    {
      name: "Pluck Synth",
      displayName: "Sintetizador de Cuerda",
      type: "PluckSynth",
      color: "#DDA0DD",
      description: "Sintetizador de cuerdas pulsadas"
    },
    {
      name: "Membrane Synth",
      displayName: "Sintetizador de Membrana",
      type: "MembraneSynth",
      color: "#FD79A8",
      description: "Sintetizador de percusión/batería"
    },
    {
      name: "Metal Synth",
      displayName: "Sintetizador Metálico",
      type: "MetalSynth",
      color: "#FDCB6E",
      description: "Sintetizador de percusión metálica"
    }
  ],
  scales: {
    Major: [0, 2, 4, 5, 7, 9, 11],
    Minor: [0, 2, 3, 5, 7, 8, 10],
    Pentatonic: [0, 2, 4, 7, 9],
    Chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  },
  noteRange: {
    min: 48,  // C3
    max: 84   // C6
  },
  tempo: {
    min: 60,
    max: 180,
    default: 120
  }
};

// Variables globales de la aplicación
let audioContext = null;
let currentInstrument = null;
let instruments = {};
let drawingNotes = [];
let isPlaying = false;
let currentScale = 'Major';
let currentTempo = 120;
let playbackSequence = null;

// Variables de p5.js
let p5Instance = null;
let canvas;
let currentInstrumentIndex = 0;
let isDrawing = false;
let lastDrawTime = 0;

// Elementos del DOM
let elements = {};

// Inicialización cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
  initializeElements();
  setupInstrumentGrid();
  setupEventListeners();
  updateStatus('Haz clic en "Iniciar Audio" para comenzar', 'info');
});

function initializeElements() {
  elements = {
    startAudioBtn: document.getElementById('startAudioBtn'),
    audioControls: document.getElementById('audioControls'),
    playbackControls: document.getElementById('playbackControls'),
    instrumentGrid: document.getElementById('instrumentGrid'),
    volumeSlider: document.getElementById('volumeSlider'),
    volumeValue: document.getElementById('volumeValue'),
    tempoSlider: document.getElementById('tempoSlider'),
    tempoValue: document.getElementById('tempoValue'),
    scaleSelect: document.getElementById('scaleSelect'),
    playBtn: document.getElementById('playBtn'),
    stopBtn: document.getElementById('stopBtn'),
    clearBtn: document.getElementById('clearBtn'),
    currentInstrument: document.getElementById('currentInstrument'),
    noteCount: document.getElementById('noteCount'),
    statusText: document.getElementById('statusText')
  };
}

function setupInstrumentGrid() {
  const grid = elements.instrumentGrid;
  grid.innerHTML = '';
  
  appData.instruments.forEach((instrument, index) => {
    const btn = document.createElement('div');
    btn.className = `instrument-btn ${index === 0 ? 'active' : ''}`;
    btn.dataset.instrument = instrument.name;
    btn.dataset.index = index;
    
    btn.innerHTML = `
      <div class="instrument-color" style="background-color: ${instrument.color}"></div>
      <div class="instrument-name">${instrument.displayName}</div>
      <div class="instrument-desc">${instrument.description}</div>
    `;
    
    btn.addEventListener('click', () => selectInstrument(index));
    grid.appendChild(btn);
  });
}

function setupEventListeners() {
  // Botón de inicio de audio
  elements.startAudioBtn.addEventListener('click', initializeAudio);
  
  // Controles de volumen
  elements.volumeSlider.addEventListener('input', updateVolume);
  elements.tempoSlider.addEventListener('input', updateTempo);
  elements.scaleSelect.addEventListener('change', updateScale);
  
  // Controles de reproducción
  elements.playBtn.addEventListener('click', playMelody);
  elements.stopBtn.addEventListener('click', stopMelody);
  elements.clearBtn.addEventListener('click', clearCanvas);
}

async function initializeAudio() {
  try {
    // Inicializar Tone.js
    await Tone.start();
    audioContext = Tone.context;
    
    // Crear instrumentos
    createInstruments();
    
    // Actualizar UI
    elements.startAudioBtn.textContent = 'Audio Iniciado';
    elements.startAudioBtn.disabled = true;
    elements.audioControls.classList.remove('audio-inactive');
    elements.audioControls.classList.add('audio-active');
    elements.playbackControls.classList.remove('audio-inactive');
    elements.playbackControls.classList.add('audio-active');
    
    // Inicializar p5.js
    initializeP5();
    
    updateStatus('Audio iniciado correctamente - ¡Comienza a dibujar!', 'success');
    
  } catch (error) {
    console.error('Error al inicializar audio:', error);
    updateStatus('Error al inicializar audio', 'error');
  }
}

function createInstruments() {
  appData.instruments.forEach(instrumentData => {
    let synth;
    
    switch(instrumentData.type) {
      case 'Synth':
        synth = new Tone.Synth().toDestination();
        break;
      case 'MonoSynth':
        synth = new Tone.MonoSynth().toDestination();
        break;
      case 'FMSynth':
        synth = new Tone.FMSynth().toDestination();
        break;
      case 'AMSynth':
        synth = new Tone.AMSynth().toDestination();
        break;
      case 'PolySynth':
        synth = new Tone.PolySynth().toDestination();
        break;
      case 'PluckSynth':
        synth = new Tone.PluckSynth().toDestination();
        break;
      case 'MembraneSynth':
        synth = new Tone.MembraneSynth().toDestination();
        break;
      case 'MetalSynth':
        synth = new Tone.MetalSynth().toDestination();
        break;
      default:
        synth = new Tone.Synth().toDestination();
    }
    
    instruments[instrumentData.name] = synth;
  });
  
  // Seleccionar el primer instrumento
  currentInstrument = instruments[appData.instruments[0].name];
}

function selectInstrument(index) {
  // Actualizar UI
  document.querySelectorAll('.instrument-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelector(`[data-index="${index}"]`).classList.add('active');
  
  // Cambiar instrumento
  currentInstrumentIndex = index;
  const instrumentData = appData.instruments[index];
  currentInstrument = instruments[instrumentData.name];
  
  elements.currentInstrument.textContent = instrumentData.displayName;
  updateStatus(`Instrumento cambiado a: ${instrumentData.displayName}`, 'info');
}

function updateVolume() {
  const volume = elements.volumeSlider.value;
  elements.volumeValue.textContent = `${volume}%`;
  
  // Convertir a dB (rango aproximado: -60dB a 0dB)
  const volumeDb = (volume / 100) * 60 - 60;
  Tone.Destination.volume.value = volumeDb;
}

function updateTempo() {
  currentTempo = parseInt(elements.tempoSlider.value);
  elements.tempoValue.textContent = currentTempo;
  Tone.Transport.bpm.value = currentTempo;
}

function updateScale() {
  currentScale = elements.scaleSelect.value;
  updateStatus(`Escala cambiada a: ${elements.scaleSelect.options[elements.scaleSelect.selectedIndex].text}`, 'info');
}

function updateStatus(message, type = 'info') {
  elements.statusText.textContent = message;
  elements.statusText.className = `status status--${type}`;
}

// Funciones de p5.js
function initializeP5() {
  new p5(sketch, 'p5Canvas');
}

const sketch = (p) => {
  p5Instance = p; // Guardar referencia global
  
  p.setup = function() {
    canvas = p.createCanvas(800, 500);
    p.background(20, 25, 30);
    p.strokeWeight(3);
    p.noFill();
  };
  
  p.draw = function() {
    // Dibujar en tiempo real mientras se arrastra el mouse
    if (p.mouseIsPressed && isMouseInCanvas(p)) {
      const currentTime = p.millis();
      if (currentTime - lastDrawTime > 50) { // Throttle para evitar demasiadas notas
        drawAndPlayNote(p.mouseX, p.mouseY, p);
        lastDrawTime = currentTime;
      }
    }
  };
  
  p.mousePressed = function() {
    if (isMouseInCanvas(p) && currentInstrument) {
      isDrawing = true;
      drawAndPlayNote(p.mouseX, p.mouseY, p);
      return false; // Prevenir comportamiento por defecto
    }
  };
  
  p.mouseReleased = function() {
    isDrawing = false;
  };
  
  // Soporte para dispositivos táctiles
  p.touchStarted = function() {
    if (isMouseInCanvas(p) && currentInstrument) {
      isDrawing = true;
      drawAndPlayNote(p.mouseX, p.mouseY, p);
      return false;
    }
  };
  
  p.touchEnded = function() {
    isDrawing = false;
    return false;
  };
};

function isMouseInCanvas(p) {
  return p.mouseX >= 0 && p.mouseX <= p.width && p.mouseY >= 0 && p.mouseY <= p.height;
}

function drawAndPlayNote(x, y, p) {
  // Obtener el color del instrumento actual
  const instrumentColor = appData.instruments[currentInstrumentIndex].color;
  
  // Dibujar punto
  p.stroke(instrumentColor);
  p.strokeWeight(8);
  p.point(x, y);
  
  // Conectar con línea si es parte del mismo trazo
  if (drawingNotes.length > 0) {
    const lastNote = drawingNotes[drawingNotes.length - 1];
    if (lastNote.instrument === currentInstrumentIndex) {
      p.strokeWeight(3);
      p.line(lastNote.x, lastNote.y, x, y);
    }
  }
  
  // Calcular nota musical
  const note = coordinateToNote(x, y, p.height);
  
  // Reproducir nota
  if (currentInstrument && note) {
    try {
      currentInstrument.triggerAttackRelease(note, '8n');
    } catch (error) {
      console.error('Error al reproducir nota:', error);
    }
  }
  
  // Guardar nota para reproducción posterior
  const noteData = {
    x: x,
    y: y,
    note: note,
    time: Tone.now(),
    instrument: currentInstrumentIndex,
    color: instrumentColor
  };
  
  drawingNotes.push(noteData);
  updateNoteCount();
}

function coordinateToNote(x, y, canvasHeight) {
  // Mapear Y a rango de notas (invertido: arriba = agudo, abajo = grave)
  const normalizedY = 1 - (y / canvasHeight);
  const noteRange = appData.noteRange.max - appData.noteRange.min;
  let midiNote = appData.noteRange.min + Math.floor(normalizedY * noteRange);
  
  // Aplicar escala musical
  const scale = appData.scales[currentScale];
  const octave = Math.floor(midiNote / 12);
  const noteInOctave = midiNote % 12;
  
  // Encontrar la nota más cercana en la escala
  let closestNote = scale[0];
  let minDistance = Math.abs(noteInOctave - closestNote);
  
  for (let scaleNote of scale) {
    const distance = Math.abs(noteInOctave - scaleNote);
    if (distance < minDistance) {
      minDistance = distance;
      closestNote = scaleNote;
    }
  }
  
  midiNote = octave * 12 + closestNote;
  
  // Convertir MIDI a nombre de nota
  return Tone.Frequency(midiNote, "midi").toNote();
}

function playMelody() {
  if (drawingNotes.length === 0) {
    updateStatus('No hay notas para reproducir', 'warning');
    return;
  }
  
  if (isPlaying) {
    stopMelody();
  }
  
  isPlaying = true;
  elements.playBtn.textContent = '⏸ Pausa';
  updateStatus('Reproduciendo melodía...', 'success');
  
  // Crear secuencia de reproducción
  const startTime = Tone.now() + 0.1;
  const timeScale = 4; // Ralentizar la reproducción
  
  drawingNotes.forEach((noteData, index) => {
    const playTime = startTime + (index * 0.2); // Espaciar notas uniformemente
    const instrument = instruments[appData.instruments[noteData.instrument].name];
    
    Tone.Transport.schedule((time) => {
      try {
        instrument.triggerAttackRelease(noteData.note, '8n', time);
        // Efecto visual durante la reproducción
        setTimeout(() => {
          highlightNote(noteData);
        }, (time - Tone.now()) * 1000);
      } catch (error) {
        console.error('Error en reproducción:', error);
      }
    }, playTime);
  });
  
  // Programar el final de la reproducción
  const totalDuration = drawingNotes.length * 0.2 + 1;
  setTimeout(() => {
    if (isPlaying) {
      stopMelody();
    }
  }, totalDuration * 1000);
  
  Tone.Transport.start();
}

function stopMelody() {
  isPlaying = false;
  Tone.Transport.stop();
  Tone.Transport.cancel();
  elements.playBtn.textContent = '▶ Reproducir';
  updateStatus('Reproducción detenida', 'info');
}

function highlightNote(noteData) {
  // Esta función podría añadir efectos visuales durante la reproducción
  // Por ahora simplemente actualiza el estado
  updateStatus(`Reproduciendo: ${noteData.note}`, 'success');
}

function clearCanvas() {
  // Limpiar el lienzo de p5.js
  if (p5Instance) {
    p5Instance.background(20, 25, 30);
  }
  
  // Limpiar los datos de las notas
  drawingNotes = [];
  
  // Detener reproducción si está activa
  if (isPlaying) {
    stopMelody();
  }
  
  // Actualizar contador de notas
  updateNoteCount();
  
  // Actualizar estado
  updateStatus('Lienzo limpiado', 'info');
}

function updateNoteCount() {
  elements.noteCount.textContent = drawingNotes.length;
}