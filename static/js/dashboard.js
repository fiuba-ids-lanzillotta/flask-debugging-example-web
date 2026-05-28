/*
 * dashboard.js — 6 BUGS INTENCIONALES para debuggear con Chrome DevTools.
 *
 * Como debuggear:
 *   1. Abrir DevTools (F12).
 *   2. Pestana "Sources" → encontrar "static/js/dashboard.js" en la sidebar.
 *   3. Click en el numero de linea para poner breakpoints.
 *   4. Recargar la pagina. El debugger se detiene en cada breakpoint.
 *   5. Inspeccionar variables pasando el mouse, o desde el panel "Scope".
 *   6. Console (Esc) tiene acceso al contexto del breakpoint.
 *
 * Tip:
 *   - El statement `debugger;` en el codigo hace que el debugger se detenga
 *     automaticamente al pasar por esa linea (siempre que DevTools este abierto).
 */

// ====================================================================
// BUG #JS-1: addEventListener antes de que el DOM exista
// --------------------------------------------------------------------
// Este script se carga en el <head>... ah no, en realidad esta al final del body
// asi que en este caso ESPECIFICO funciona, pero si alguien lo mueve al head,
// `document.getElementById('btn-recargar')` devuelve `null` y `.addEventListener`
// rompe con: "Cannot read properties of null".
//
// Para mostrar el bug, ABRIR EL HTML y mover el <script> al <head>, o usar
// la version comentada de abajo que intenta acceder a un elemento que no
// existe todavia.
// ====================================================================
document.getElementById('btn-recargar').addEventListener('click', cargarTareas);
document.getElementById('btn-mostrar-completadas').addEventListener('click', mostrarSoloCompletadas);


// ====================================================================
// BUG #JS-2: fetch sin chequear `response.ok` — los 4xx/5xx pasan silenciosos
// --------------------------------------------------------------------
// Si la API esta caida o devuelve un error, `response.json()` puede levantar,
// o puede que parsee un body de error como si fueran datos validos.
// ====================================================================
async function cargarStats() {
    const response = await fetch('/api/stats');
    // FALTA: if (!response.ok) { throw new Error(`HTTP ${response.status}`); }
    const stats = await response.json();

    const ul = document.getElementById('stats-list');
    ul.innerHTML = '';
    ul.innerHTML += `<li>Total: ${stats.total}</li>`;
    ul.innerHTML += `<li>Completadas: ${stats.completadas}</li>`;
    ul.innerHTML += `<li>Pendientes: ${stats.pendientes}</li>`;
    ul.innerHTML += `<li>Promedio prioridad: ${stats.promedio_prioridad}</li>`;
    ul.innerHTML += `<li>Mas urgente: ${stats.urgente.titulo} (${stats.urgente.vence})</li>`;
}


// ====================================================================
// BUG #JS-3: closure con `var` en un loop — todos los botones loguean lo mismo
// --------------------------------------------------------------------
// `var` no crea scope por iteracion. Cuando el callback se ejecuta (al hacer
// click), `i` ya termino el loop y vale `tareas.length`. Resultado: TODOS los
// botones imprimen el mismo ID (el de la ultima tarea).
//
// Fix: usar `let` en lugar de `var`.
// ====================================================================
function renderBotones(tareas) {
    const div = document.getElementById('botones-acciones');
    div.innerHTML = '';

    for (var i = 0; i < tareas.length; i++) {
        const btn = document.createElement('button');
        btn.textContent = `Tarea ${tareas[i].id}`;
        btn.addEventListener('click', function() {
            alert(`Clickeaste el boton para la tarea ID = ${tareas[i].id}`);
        });
        div.appendChild(btn);
    }
}


// ====================================================================
// BUG #JS-4: comparacion `==` con tipo distinto
// --------------------------------------------------------------------
// Algunas tareas tienen `completada: false`, otras (las creadas via POST sin
// pasar `completada`) llegan como `null` (bug #5 de la API). Con `== true`
// solo matchean las que son `true`; con `!= true` matchean false Y null.
// PERO el filtro de abajo dice `t.completada == false`, que en JS NO matchea
// null (`null == false` es false).
//
// Resultado: las tareas con `completada: null` no aparecen en ningun grupo.
// ====================================================================
let mostrandoSoloCompletadas = false;
function mostrarSoloCompletadas() {
    mostrandoSoloCompletadas = !mostrandoSoloCompletadas;
    if (mostrandoSoloCompletadas) {
        renderTabla(window.__tareas.filter(t => t.completada == true));
    } else {
        // bug: si alguna tarea viene con completada:null, no entra ni en true ni en false.
        renderTabla(window.__tareas.filter(t => t.completada == false));
    }
}


// ====================================================================
// BUG #JS-5: async sin await — la funcion termina antes de tener los datos
// --------------------------------------------------------------------
// `cargarTareas()` llama a `fetch` SIN await, asi que `data` no es la lista
// sino una Promise. `data.forEach` rompe con "data.forEach is not a function".
// ====================================================================
async function cargarTareas() {
    const tbody = document.getElementById('tbody');
    tbody.innerHTML = '<tr><td colspan="4">Cargando...</td></tr>';

    const data = fetch('/api/tareas').then(r => r.json());  // falta await
    window.__tareas = data;
    renderTabla(data);
    renderBotones(data);
}


// ====================================================================
// BUG #JS-6 (sutil): innerHTML += en loop pierde event handlers
// --------------------------------------------------------------------
// Aunque visualmente la tabla se ve bien, si previamente teniamos handlers
// enganchados a los <tr> existentes, hacer `tbody.innerHTML += ...` re-crea
// los nodos del DOM y se pierden. En este ejemplo basico se ve menos, pero
// es una de las trampas mas comunes con manipulacion de DOM.
//
// (Bonus: tambien es ineficiente — recrea todo el DOM en cada iteracion.)
// ====================================================================
function renderTabla(tareas) {
    const tbody = document.getElementById('tbody');
    tbody.innerHTML = '';

    if (!tareas || tareas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4">Sin tareas.</td></tr>';
        return;
    }

    for (const t of tareas) {
        const estado = t.completada ? 'OK' : 'Pendiente';
        // Bug latente: innerHTML += en loop.
        tbody.innerHTML += `<tr>
            <td>${t.id}</td>
            <td>${t.titulo}</td>
            <td>${t.vence}</td>
            <td>${estado}</td>
        </tr>`;
    }
}


// Disparamos la carga inicial.
cargarStats();
cargarTareas();
