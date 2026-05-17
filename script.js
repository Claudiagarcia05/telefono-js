const telefono = {
  // Atributos básicos
  pantalla: null,
  botonVerde: null,
  historial: null,
  texto: "",
  enLlamada: false,
  
  // Para el multiclick
  ultimaTecla: null,
  contadorClicks: 0,
  timerReinicio: null,
  timerCumple: null,
  
  // Las letras de cada número
  letras: {
    "2": ["A", "B", "C"],
    "3": ["D", "E", "F"],
    "4": ["G", "H", "I"],
    "5": ["J", "K", "L"],
    "6": ["M", "N", "O"],
    "7": ["P", "Q", "R", "S"],
    "8": ["T", "U", "V"],
    "9": ["W", "X", "Y", "Z"]
  },
  
  // Iniciar todo
  iniciar() {
    this.pantalla = document.querySelector(".pantalla");
    this.botonVerde = document.querySelector(".boton-grande");
    this.historial = document.querySelector(".historial");
    
    this.mostrarTexto();
    this.recuperarUltimoNumero();
    this.eventos();
  },
  
  // Mostrar en pantalla
  mostrarTexto() {
    this.pantalla.value = this.texto;
    this.cambiarColorBoton();
  },
  
  // Cambiar color del botón verde (gris si no son 9 dígitos)
  cambiarColorBoton() {
    if (/^\d{9}$/.test(this.texto)) {
      this.botonVerde.style.background = "var(--verde)";
    } else {
      this.botonVerde.style.background = "gray";
    }
  },
  
  // Reiniciar el contador de multiclick
  reiniciarContador() {
    this.ultimaTecla = null;
    this.contadorClicks = 0;
    if (this.timerReinicio) clearTimeout(this.timerReinicio);
    this.timerReinicio = null;
  },
  
  // Programar reinicio
  programarReinicio() {
    if (this.timerReinicio) clearTimeout(this.timerReinicio);
    this.timerReinicio = setTimeout(() => {
      this.reiniciarContador();
    }, 700);
  },
  
  // Obtener número y sus letras
  obtenerLista(valor) {
    if (this.letras[valor]) {
      return [valor, ...this.letras[valor]];
    }
    return [valor];
  },
  
  // Reemplazar última letra
  reemplazarUltimo(caracter) {
    if (this.texto.length === 0) {
      this.texto = caracter;
    } else {
      this.texto = this.texto.slice(0, -1) + caracter;
    }
  },
  
  // Manejar presión de tecla numérica
  presionarTecla(valor) {
    if (this.enLlamada) return;
    
    const esMismaTecla = (valor === this.ultimaTecla);
    const lista = this.obtenerLista(valor);
    
    if (!esMismaTecla) {
      // Tecla nueva
      this.reiniciarContador();
      this.ultimaTecla = valor;
      this.contadorClicks = 1;
      this.texto += lista[0];
      this.mostrarTexto();
      this.programarReinicio();
      this.buscarCumple();
    } else {
      // Misma tecla - cambio de letra
      this.contadorClicks++;
      const indice = (this.contadorClicks - 1) % lista.length;
      this.reemplazarUltimo(lista[indice]);
      this.mostrarTexto();
      this.programarReinicio();
      this.buscarCumple();
    }
  },
  
  // Buscar si escribió "CUMPLE"
  buscarCumple() {
    if (this.texto.toUpperCase().includes("CUMPLE")) {
      if (this.timerCumple) clearTimeout(this.timerCumple);
      this.timerCumple = setTimeout(() => {
        this.reiniciarTodo();
      }, 3000);
    }
  },
  
  // Reiniciar toda la app
  reiniciarTodo() {
    this.reiniciarContador();
    if (this.timerCumple) clearTimeout(this.timerCumple);
    this.texto = "";
    this.enLlamada = false;
    this.mostrarTexto();
  },
  
  // Botón rojo
  botonRojo() {
    this.reiniciarContador();
    
    if (this.enLlamada) {
      // Colgar
      this.enLlamada = false;
      this.texto = "COLGANDO";
      this.mostrarTexto();
      this.limpiarHistorial();
      
      setTimeout(() => {
        this.texto = "";
        this.mostrarTexto();
      }, 1000);
    } else {
      // Limpiar
      this.texto = "";
      this.mostrarTexto();
    }
  },
  
  // Botón R - recuperar último número
  botonR() {
    if (this.enLlamada) return;
    this.reiniciarContador();
    const ultimo = sessionStorage.getItem("ultimoNumero");
    if (ultimo && /^\d{9}$/.test(ultimo)) {
      this.texto = ultimo;
      this.mostrarTexto();
    }
  },
  
  // Botón verde - llamar
  botonVerdePresionado() {
    this.reiniciarContador();
    if (this.enLlamada) return;
    
    // Validar 9 dígitos
    if (!/^\d{9}$/.test(this.texto)) return;
    
    // Guardar en storage
    sessionStorage.setItem("ultimoNumero", this.texto);
    
    this.enLlamada = true;
    this.pantalla.value = "LLAMANDO";
    
    // Agregar al historial
    this.agregarHistorial(this.texto);
  },
  
  // Agregar número al historial (DOM)
  agregarHistorial(numero) {
    if (!this.historial) return;
    const elemento = document.createElement("div");
    elemento.className = "historial__item";
    elemento.textContent = numero;
    this.historial.appendChild(elemento);
  },
  
  // Limpiar historial
  limpiarHistorial() {
    if (this.historial) {
      this.historial.innerHTML = "";
    }
  },
  
  // Recuperar último número guardado
  recuperarUltimoNumero() {
    const ultimo = sessionStorage.getItem("ultimoNumero");
    if (ultimo && /^\d{9}$/.test(ultimo)) {
      this.texto = ultimo;
      this.mostrarTexto();
    }
  },
  
  // Configurar todos los eventos
  eventos() {
    // Evento para todas las teclas del teclado
    document.querySelector(".teclado").addEventListener("mouseup", (e) => {
      e.preventDefault();
      const boton = e.target.closest("button.tecla");
      if (!boton) return;
      
      const valor = boton.dataset.valor;
      
      if (valor === "rojo") {
        this.botonRojo();
      } else if (valor === "R") {
        this.botonR();
      } else {
        this.presionarTecla(valor);
      }
    });
    
    // Evento para botón verde
    this.botonVerde.addEventListener("mouseup", (e) => {
      e.preventDefault();
      this.botonVerdePresionado();
    });
    
    // Bloquear teclado físico
    document.addEventListener("keydown", (e) => {
      e.preventDefault();
    });
  }
};

// Iniciar cuando cargue la página
document.addEventListener("DOMContentLoaded", () => {
  telefono.iniciar();
});