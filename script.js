"use strict";

const teclado = document.querySelector(".teclado");
const botonVerde = document.querySelector(".boton-grande");
const pantalla = document.querySelector(".pantalla");

if (!teclado || !botonVerde || !pantalla) {
	throw new Error("No se encontró la estructura esperada en el DOM.");
}

const DURACION_MULTIPULSACION_MS = 700;

const mapeoLetrasPorNumero = {
	"2": ["A", "B", "C"],
	"3": ["D", "E", "F"],
	"4": ["G", "H", "I"],
	"5": ["J", "K", "L"],
	"6": ["M", "N", "O"],
	"7": ["P", "Q", "R", "S"],
	"8": ["T", "U", "V"],
	"9": ["W", "X", "Y", "Z"],
};

let textoEnPantalla = "";
let estaEnModoLlamada = false;
let numeroMarcadoParaLlamar = "";

let ultimaTeclaPulsada = null;
let cantidadPulsacionesConsecutivas = 0;
let idTemporizadorReinicio = null;

function renderizarPantalla() {
	pantalla.textContent = textoEnPantalla;
}

function reiniciarMultPulsacion() {
	ultimaTeclaPulsada = null;
	cantidadPulsacionesConsecutivas = 0;
	if (idTemporizadorReinicio !== null) {
		window.clearTimeout(idTemporizadorReinicio);
		idTemporizadorReinicio = null;
	}
}

function programarReinicioMultPulsacion() {
	if (idTemporizadorReinicio !== null) {
		window.clearTimeout(idTemporizadorReinicio);
	}
	idTemporizadorReinicio = window.setTimeout(() => {
		reiniciarMultPulsacion();
	}, DURACION_MULTIPULSACION_MS);
}

function obtenerSecuencia(valor) {
	const letras = mapeoLetrasPorNumero[valor];
	if (!letras) return [valor];
	return [valor, ...letras];
}

function reemplazarUltimoCaracter(nuevoCaracter) {
	if (textoEnPantalla.length === 0) {
		textoEnPantalla = nuevoCaracter;
		return;
	}
	textoEnPantalla = textoEnPantalla.slice(0, -1) + nuevoCaracter;
}

function manejarPulsacionDeTecla(valor) {
	if (estaEnModoLlamada) return;

	const esRepeticionRapida = valor === ultimaTeclaPulsada;
	const secuencia = obtenerSecuencia(valor);

	if (!esRepeticionRapida) {
		// Nueva tecla (o pasó el tiempo): se añade el primer elemento (el número).
		reiniciarMultPulsacion();
		ultimaTeclaPulsada = valor;
		cantidadPulsacionesConsecutivas = 1;
		textoEnPantalla += secuencia[0];
		renderizarPantalla();
		programarReinicioMultPulsacion();
		return;
	}

	// Misma tecla pulsada rápido: ciclo número -> letra1 -> letra2 -> ...
	cantidadPulsacionesConsecutivas += 1;
	const indice = (cantidadPulsacionesConsecutivas - 1) % secuencia.length;
	const caracter = secuencia[indice];
	reemplazarUltimoCaracter(caracter);
	renderizarPantalla();
	programarReinicioMultPulsacion();
}

function manejarBotonRojo() {
	reiniciarMultPulsacion();

	if (estaEnModoLlamada) {
		// “Colgar”
		estaEnModoLlamada = false;
		numeroMarcadoParaLlamar = "";
		textoEnPantalla = "COLGANDO";
		renderizarPantalla();
		textoEnPantalla = "";
		return;
	}

	textoEnPantalla = "";
	renderizarPantalla();
}

function manejarBotonVerde() {
	reiniciarMultPulsacion();
	if (estaEnModoLlamada) return;

	// Solo se permite “LLAMANDO” si hay exactamente 9 dígitos.
	if (!/^\d{9}$/.test(textoEnPantalla)) return;

	estaEnModoLlamada = true;
	numeroMarcadoParaLlamar = textoEnPantalla;
	pantalla.textContent = "LLAMANDO";
}

teclado.addEventListener("click", (evento) => {
	const boton = evento.target.closest("button.tecla");
	if (!boton) return;

	const valor = boton.dataset.valor;
	if (!valor) return;

	if (valor === "rojo") {
		manejarBotonRojo();
		return;
	}

	manejarPulsacionDeTecla(valor);
});

botonVerde.addEventListener("click", () => {
	manejarBotonVerde();
});
