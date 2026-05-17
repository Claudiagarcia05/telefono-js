const remoto = {
  // Estado del mando
  canal: 1,
  volumen: 50,
  encendido: true,
  inputActual: "",
  timerReinicio: null,
  displayCanal: null,
  botonPoder: null,
  displayVolumen: null,
  relleno: null,
  
  // Iniciar
  iniciar() {
    this.displayCanal = document.getElementById("canal");
    this.botonPoder = document.querySelector(".btn-poder");
    this.relleno = document.getElementById("volumen-relleno");
    this.displayVolumen = document.getElementById("volumen-texto");
    
    this.mostrarCanal();
    this.mostrarVolumen();
    this.agregarEventos();
  },
  
  // Mostrar canal en pantalla
  mostrarCanal() {
    if (this.encendido) {
      this.displayCanal.textContent = String(this.canal).padStart(2, "0");
    } else {
      this.displayCanal.textContent = "--";
    }
  },
  
  // Mostrar volumen
  mostrarVolumen() {
    const porcentaje = this.volumen;
    this.relleno.style.width = porcentaje + "%";
    this.displayVolumen.textContent = porcentaje + "%";
  },
  
  // Agregar eventos a los botones
  agregarEventos() {
    // Botones de acción
    const botonesAccion = document.querySelectorAll("[data-accion]");
    botonesAccion.forEach(boton => {
      boton.addEventListener("click", (e) => {
        const accion = e.currentTarget.dataset.accion;
        this.ejecutarAccion(accion);
      });
    });
    
    // Botones numéricos
    const botonesNumero = document.querySelectorAll("[data-numero]");
    botonesNumero.forEach(boton => {
      boton.addEventListener("click", (e) => {
        if (this.encendido) {
          const numero = e.currentTarget.dataset.numero;
          this.introducirNumero(numero);
        }
      });
    });
  },
  
  // Ejecutar acciones del mando
  ejecutarAccion(accion) {
    if (!this.encendido && accion !== "poder") {
      return;
    }
    
    switch(accion) {
      case "poder":
        this.togglePoder();
        break;
      case "canal-mas":
        this.cambiarCanal(1);
        break;
      case "canal-menos":
        this.cambiarCanal(-1);
        break;
      case "vol-mas":
        this.cambiarVolumen(5);
        break;
      case "vol-menos":
        this.cambiarVolumen(-5);
        break;
      case "ok":
        this.aceptar();
        break;
      case "arriba":
      case "abajo":
      case "izq":
      case "der":
        this.navegar(accion);
        break;
    }
  },
  
  // Encender/Apagar
  togglePoder() {
    this.encendido = !this.encendido;
    this.mostrarCanal();
    
    if (this.encendido) {
      this.registrarAccion("TV encendida");
    } else {
      this.registrarAccion("TV apagada");
    }
  },
  
  // Introducir número (concatenar dígitos)
  introducirNumero(numero) {
    this.inputActual += numero;
    
    // Limitar a 2 dígitos
    if (this.inputActual.length > 2) {
      this.inputActual = numero;
    }
    
    this.canal = parseInt(this.inputActual);
    this.mostrarCanal();
    this.registrarAccion(`Entrada: ${this.inputActual}`);
    
    // Reiniciar el input después de 2 segundos si no hay más clicks
    clearTimeout(this.timerReinicio);
    this.timerReinicio = setTimeout(() => {
      this.inputActual = "";
    }, 2000);
  },
  
  // Cambiar canal
  cambiarCanal(incremento) {
    this.canal += incremento;
    
    // Limitar entre 0 y 99
    if (this.canal < 0) this.canal = 0;
    if (this.canal > 99) this.canal = 99;
    
    this.mostrarCanal();
    this.registrarAccion(`Canal: ${String(this.canal).padStart(2, "0")}`);
  },
  
  // Cambiar volumen
  cambiarVolumen(incremento) {
    this.volumen += incremento;
    
    // Limitar entre 0 y 100
    if (this.volumen < 0) this.volumen = 0;
    if (this.volumen > 100) this.volumen = 100;
    
    this.mostrarVolumen();
    this.registrarAccion(`Volumen: ${this.volumen}%`);
  },
  
  // Aceptar (OK)
  aceptar() {
    this.registrarAccion("OK presionado");
  },
  
  // Navegar
  navegar(direccion) {
    const direcciones = {
      "arriba": "↑",
      "abajo": "↓",
      "izq": "←",
      "der": "→"
    };
    
    this.registrarAccion(`Navegación: ${direcciones[direccion]}`);
  },
  
  // Registrar acciones en consola
  registrarAccion(mensaje) {
    console.log(`[Mando] ${mensaje}`);
  }
};

// Iniciar cuando carga el DOM
document.addEventListener("DOMContentLoaded", () => {
  remoto.iniciar();
});
