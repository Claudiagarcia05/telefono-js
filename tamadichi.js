const tamadichi = {
  hambre: 100,
  energia: 100,
  felicidad: 100,
  higiene: 100,
  salud: 100,
  edad: 0,
  vivo: true,
  tiempo: null,

  iniciar() {
    this.cacheDom();
    this.agregarEventos();
    this.render();
    this.correrTiempo();
  },

  cacheDom() {
    this.els = {
      mascota: document.getElementById("mascota"),
      estado: document.getElementById("estado"),
      edad: document.getElementById("edad"),
      mensaje: document.getElementById("mensaje"),
      hambreBar: document.getElementById("hambreBar"),
      energiaBar: document.getElementById("energiaBar"),
      felicidadBar: document.getElementById("felicidadBar"),
      higieneBar: document.getElementById("higieneBar"),
      saludBar: document.getElementById("saludBar"),
      botones: Array.from(document.querySelectorAll("[data-accion]")),
      reiniciar: document.getElementById("reiniciar")
    };
  },

  agregarEventos() {
    this.els.botones.forEach((boton) => {
      boton.addEventListener("click", () => {
        const accion = boton.dataset.accion;
        this.hacerAccion(accion);
      });
    });

    this.els.reiniciar.addEventListener("click", () => this.reiniciar());
  },

  correrTiempo() {
    this.detenerTiempo();
    this.tiempo = setInterval(() => {
      if (!this.vivo) return;

      this.hambre -= 4;
      this.energia -= 3;
      this.felicidad -= 3;
      this.higiene -= 2;
      this.edad += 1;

      if (this.hambre < 25 || this.energia < 25 || this.higiene < 25) {
        this.salud -= 4;
      } else {
        this.salud -= 1;
      }

      this.normalizarStats();
      this.verificarEstadoCritico();
      this.render();
    }, 2000);
  },

  detenerTiempo() {
    if (this.tiempo) {
      clearInterval(this.tiempo);
      this.tiempo = null;
    }
  },

  hacerAccion(accion) {
    if (!this.vivo) return;

    switch (accion) {
      case "alimentar":
        this.hambre += 22;
        this.higiene -= 5;
        this.energia += 2;
        this.escribir("Le diste comida rica.");
        break;
      case "jugar":
        this.felicidad += 22;
        this.energia -= 12;
        this.hambre -= 6;
        this.escribir("Se divirtio mucho jugando.");
        break;
      case "dormir":
        this.energia += 28;
        this.hambre -= 8;
        this.felicidad -= 2;
        this.escribir("Tomo una siesta.");
        break;
      case "limpiar":
        this.higiene += 30;
        this.felicidad -= 3;
        this.escribir("Quedo bien limpio.");
        break;
      case "medicar":
        this.salud += 24;
        this.felicidad -= 5;
        this.energia -= 3;
        this.escribir("Ya se siente mejor.");
        break;
      default:
        return;
    }

    this.normalizarStats();
    this.verificarEstadoCritico();
    this.render();
  },

  normalizarStats() {
    this.hambre = this.limitar(this.hambre);
    this.energia = this.limitar(this.energia);
    this.felicidad = this.limitar(this.felicidad);
    this.higiene = this.limitar(this.higiene);
    this.salud = this.limitar(this.salud);
  },

  limitar(valor) {
    return Math.max(0, Math.min(100, valor));
  },

  verificarEstadoCritico() {
    if (this.salud <= 0) {
      this.vivo = false;
      this.escribir("Tu Tamadichi se debilito demasiado. Reinicia para volver a intentarlo.");
      this.detenerTiempo();
      this.bloquearBotones(true);
      return;
    }

    this.bloquearBotones(false);
  },

  bloquearBotones(bloquear) {
    this.els.botones.forEach((b) => {
      b.disabled = bloquear;
    });
  },

  obtenerAnimo() {
    const promedio = (this.hambre + this.energia + this.felicidad + this.higiene + this.salud) / 5;

    if (!this.vivo) return { cara: "(x_x)", texto: "Estoy agotado" };
    if (promedio >= 80) return { cara: "(o^.^o)", texto: "Estoy excelente" };
    if (promedio >= 60) return { cara: "(o^-^o)", texto: "Estoy bien" };
    if (promedio >= 40) return { cara: "(o-.-o)", texto: "Necesito atencion" };
    return { cara: "(oT_To)", texto: "Me siento mal" };
  },

  render() {
    const animo = this.obtenerAnimo();
    this.els.mascota.textContent = animo.cara;
    this.els.estado.textContent = animo.texto;
    this.els.edad.textContent = `Edad: ${this.edad}`;

    this.els.hambreBar.style.width = `${this.hambre}%`;
    this.els.energiaBar.style.width = `${this.energia}%`;
    this.els.felicidadBar.style.width = `${this.felicidad}%`;
    this.els.higieneBar.style.width = `${this.higiene}%`;
    this.els.saludBar.style.width = `${this.salud}%`;
  },

  escribir(texto) {
    this.els.mensaje.textContent = texto;
  },

  reiniciar() {
    this.hambre = 100;
    this.energia = 100;
    this.felicidad = 100;
    this.higiene = 100;
    this.salud = 100;
    this.edad = 0;
    this.vivo = true;

    this.bloquearBotones(false);
    this.escribir("Nuevo comienzo. Cuidalo bien.");
    this.render();
    this.correrTiempo();
  }
};

document.addEventListener("DOMContentLoaded", () => {
  tamadichi.iniciar();
});
