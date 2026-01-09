
// Función para validar el input de confianza en tiempo real
function validarConfianza(input) {
  const valor = parseFloat(input.value);
  
  if (input.value === "") {
    input.setCustomValidity("");
    return;
  }
  
  if (isNaN(valor)) {
    input.setCustomValidity("Debe ser un número (ej: 90, 95.5, 99)");
  } else if (valor <= 0) {
    input.setCustomValidity("El porcentaje debe ser mayor que 0");
  } else if (valor >= 100) {
    input.setCustomValidity("El porcentaje debe ser menor que 100");
  } else {
    input.setCustomValidity("");
  }
}

// Función para convertir porcentaje a valor Z usando tabla e interpolación
function obtenerZDesdePorcentaje(porcentaje) {
  // Validar que el porcentaje esté en rango válido
  if (porcentaje <= 0 || porcentaje >= 100) {
    return 1.96; 
  }
  
  // Convertir porcentaje a probabilidad 
  const confianza = porcentaje / 100;
  
  // Tabla de valores Z comunes (ampliada)
  const tablaZ = {
    0.50: 0.674,
    0.60: 0.842,
    0.70: 1.036,
    0.75: 1.150,
    0.80: 1.282,
    0.85: 1.440,
    0.90: 1.645,
    0.92: 1.751,
    0.94: 1.881,
    0.95: 1.960,
    0.96: 2.054,
    0.97: 2.170,
    0.98: 2.326,
    0.99: 2.576,
    0.995: 2.807,
    0.997: 2.968,
    0.998: 3.090,
    0.999: 3.291
  };
  
  // Redondear a 3 decimales para buscar en tabla
  const confRedondeada = Math.round(confianza * 1000) / 1000;
  
  
  if (tablaZ[confRedondeada] !== undefined) {
    return tablaZ[confRedondeada];
  }
  
  
  const keys = Object.keys(tablaZ).map(Number).sort((a, b) => a - b);
  
  
  if (confianza < keys[0]) {
    return tablaZ[keys[0]];
  }
  
  
  if (confianza > keys[keys.length - 1]) {
    return tablaZ[keys[keys.length - 1]];
  }
  
  
  for (let i = 0; i < keys.length - 1; i++) {
    if (confianza >= keys[i] && confianza <= keys[i + 1]) {     
      const z1 = tablaZ[keys[i]];
      const z2 = tablaZ[keys[i + 1]];
      const factor = (confianza - keys[i]) / (keys[i + 1] - keys[i]);
      return z1 + (z2 - z1) * factor;
    }
  }    
  return 1.96;
}


function calcular() {
  const mensaje = document.getElementById("mensaje");
  mensaje.style.display = "none";
  mensaje.className = "mensaje";
  mensaje.innerText = "";
  
  const tipo = document.getElementById("tipo").value;
  
  const porcentajeInput = document.getElementById("confianza").value;
  
  if (porcentajeInput === "") {
    mostrarModal(
      "Campo requerido",
      "Por favor ingresa un nivel de confianza (ej: 90, 95.5, 99)"
    );
    return;
  }
  
  const porcentaje = parseFloat(porcentajeInput);
 
  if (isNaN(porcentaje)) {
    mostrarModal(
      "Valor inválido",
      "El nivel de confianza debe ser un número (ej: 90, 95.5, 99)"
    );
    return;
  }
  
  if (porcentaje <= 0 || porcentaje >= 100) {
    mostrarModal(
      "Rango inválido",
      "El nivel de confianza debe estar entre 0 y 100 (excluyendo 0 y 100).\n\nEjemplos válidos: 80, 90.5, 95, 99.9"
    );
    return;
  }
  
  const Z = obtenerZDesdePorcentaje(porcentaje);
  
  let n = 0;
  let formula = "";

  // CÁLCULO PARA MEDIA
  if (tipo === "media") {
    const sigma = parseFloat(document.getElementById("sigma").value);
    const E = parseFloat(document.getElementById("errorMedia").value);

    if (isNaN(sigma) || isNaN(E)) {
      mostrarModal(
        "Datos incompletos",
        "Por favor ingresa valores para:\n- Desviación estándar estimada (σ)\n- Margen de error máximo (E)"
      );
      return;
    }
    
    if (sigma <= 0) {
      mostrarModal(
        "Desviación estándar inválida",
        "La desviación estándar (σ) debe ser mayor que cero."
      );
      return;
    }
    
    if (E <= 0) {
      mostrarModal(
        "Margen de error inválido",
        "El margen de error (E) debe ser mayor que cero."
      );
      return;
    }

    // Cálculo
    n = Math.pow((Z * sigma) / E, 2);

    // Fórmula para mostrar
    formula = `$$ n = \\left( \\frac{Z \\cdot \\sigma}{E} \\right)^2 $$`;
    formula += `<br>Con: Z = ${Z.toFixed(3)} (${porcentaje}% confianza), σ = ${sigma}, E = ${E}`;

  // CÁLCULO PARA PROPORCIÓN
  } else {
    const p = parseFloat(document.getElementById("p").value);
    const E = parseFloat(document.getElementById("errorProp").value);

    // Validaciones para proporción
    if (isNaN(p) || isNaN(E)) {
      mostrarModal(
        "Datos incompletos",
        "Por favor ingresa valores para:\n- Proporción estimada (p)\n- Margen de error máximo (E)"
      );
      return;
    }
    
    if (p <= 0 || p >= 1) {
      mostrarModal(
        "Proporción inválida",
        "La proporción estimada (p) debe estar entre 0 y 1 (excluyendo 0 y 1).\n\nEjemplos válidos: 0.3, 0.5, 0.75"
      );
      return;
    }
    
    if (E <= 0) {
      mostrarModal(
        "Margen de error inválido",
        "El margen de error (E) debe ser mayor que cero."
      );
      return;
    }

    // Cálculo
    n = (Math.pow(Z, 2) * p * (1 - p)) / Math.pow(E, 2);

    // Fórmula para mostrar
    formula = `$$ n = \\frac{Z^2 \\cdot p(1-p)}{E^2} $$`;
    formula += `<br>Con: Z = ${Z.toFixed(3)} (${porcentaje}% confianza), p = ${p}, E = ${E}`;
  }

  const nRedondeado = Math.ceil(n);

  document.getElementById("resultado").innerHTML = `
    <strong>Tamaño de muestra requerido: ${nRedondeado}</strong><br>
    <small>Nivel de confianza: ${porcentaje}% | Valor Z utilizado: ${Z.toFixed(4)}</small>
  `;

  document.getElementById("formula").innerHTML = formula;
  
  document.getElementById("redondeo").innerText =
    `Cálculo exacto: n = ${n.toFixed(4)}\n` +
    `Redondeado hacia arriba para garantizar el margen de error.`;

  // Actualizar fórmulas matemáticas con MathJax
  if (window.MathJax) {
    MathJax.typeset();
  }

  // Mostrar mensaje de éxito
  mensaje.innerText = `Cálculo realizado con ${porcentaje}% de confianza`;
  mensaje.classList.add("ok");
  mensaje.style.display = "block";
}

function mostrarModal(titulo, mensaje) {
  document.getElementById("modalTitulo").innerText = titulo;
  document.getElementById("modalTexto").innerText = mensaje;
  document.getElementById("overlay").style.display = "block";
  document.getElementById("modal").style.display = "block";
}

function cerrarModal() {
  document.getElementById("overlay").style.display = "none";
  document.getElementById("modal").style.display = "none";
}

document.getElementById("tipo").addEventListener("change", function () {
  const tipo = this.value;
  document.getElementById("mediaInputs").style.display =
    tipo === "media" ? "block" : "none";
  document.getElementById("proporcionInputs").style.display =
    tipo === "proporcion" ? "block" : "none";
});


function inicializarCalculadora() {
  const inputConfianza = document.getElementById("confianza");
  inputConfianza.addEventListener("input", function() {
    validarConfianza(this);
  });
  
  console.log("Calculadora de Tamaño de Muestra inicializada");
  console.log("Características:");
  console.log("- Nivel de confianza personalizable (0-100%)");
  console.log("- Cálculo para media y proporción");
  console.log("- Validación de entradas en tiempo real");
}

document.addEventListener("DOMContentLoaded", inicializarCalculadora);