# Guion para el instructor — Web

> **Aviso:** este archivo tiene las soluciones.

## Setup

1. Levantar primero la API (`flask-debugging-example-api`) en el puerto 5000.
2. Levantar el web con la config **"Flask: levantar Web (con debugger)"**.
3. Para los bugs JS: abrir Chrome y `F12` → Sources.

---

## Bugs en Python

### PY-1 — `services/api.py::listar_tareas`

**Demo:**
1. Apagar la API (parar el proceso del repo de la API).
2. Recargar `/` → la pagina dice "No hay tareas que mostrar."
3. **No hay ningun error en la UI**, lo que da la impresion de que todo
   funciona pero "no hay datos".
4. Breakpoint en el `try:` y mostrar como `requests.get` levanta
   `ConnectionError`, pero el `except Exception:` lo traga.

**Fix:**
```python
def listar_tareas(filtros=None):
    try:
        r = requests.get(...)
        r.raise_for_status()
        return r.json()
    except requests.exceptions.RequestException as e:
        # Loguear o re-lanzar, no devolver None silenciosamente.
        app.logger.exception('Error consultando la API')
        return []
```

### PY-2 — Filtro de prioridad no funciona

**Demo:**
1. Ir a `/` con la API levantada.
2. Cambiar el dropdown "Prioridad" a "1 (alta)".
3. La lista queda vacia, aunque hay tareas con prioridad 1.
4. Breakpoint en la list comprehension del `index`.
5. Debug Console:
   ```python
   type(prioridad)        # <class 'str'>
   type(tareas[0]['prioridad'])   # <class 'int'>
   '1' == 1               # False
   ```

**Fix:**
```python
if prioridad:
    tareas = [t for t in tareas if t['prioridad'] == int(prioridad)]
```

---

## Bugs en JavaScript

Antes de cada demo, asegurarse de tener DevTools abierto antes de recargar
la pagina (sino algunos breakpoints no se enganchan a tiempo).

### JS-1 — `addEventListener` antes del DOM

**Demo:**
1. Cortar el `<script src="...">` del bloque `extra_js` y pegarlo en `<head>`
   en `templates/base.html`.
2. Recargar `/dashboard`.
3. Console: `Uncaught TypeError: Cannot read properties of null (reading 'addEventListener')`.
4. Sources → poner breakpoint en `document.getElementById('btn-recargar')`.
5. Inspeccionar el valor de retorno: `null` (porque el DOM todavia no
   tiene ese boton).

**Fix:**
- Mantener el script al final del body (como esta).
- O envolver el codigo en `document.addEventListener('DOMContentLoaded', () => { ... })`.

### JS-2 — `response.ok` no chequeado

**Demo:**
1. En `routes/tareas.py`, cambiar el endpoint `/api/stats` para que devuelva
   500 (`return jsonify({'error': 'X'}), 500`).
2. Recargar `/dashboard`. La UI muestra "Mas urgente: undefined (undefined)".
3. Breakpoint en `const response = await fetch('/api/stats');`.
4. Inspeccionar `response`: `ok: false`, `status: 500`.
5. Mostrar que `response.json()` parsea igual el body de error y lo trata
   como datos.

**Fix:**
```javascript
if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
}
```

### JS-3 — Closure con `var` en loop (el clasico)

**Demo:**
1. Recargar `/dashboard`. Aparecen N botones "Tarea 1", "Tarea 2"...
2. Hacer click en el boton "Tarea 1". El alert dice "Clickeaste el boton para
   la tarea ID = `<el ID de la ULTIMA tarea>`".
3. Breakpoint dentro del callback del `addEventListener`.
4. Click en un boton. En el panel Scope, ver que `i` vale `tareas.length`
   (el for ya termino) y `tareas[i]` es `undefined`.
5. Explicar: `var` es function-scoped, no block-scoped. Todos los callbacks
   capturan la MISMA variable `i`.

**Fix:**
```javascript
for (let i = 0; i < tareas.length; i++) { ... }
```

### JS-4 — `null == false` es `false`

**Demo:**
1. Crear una tarea via API sin pasar `completada`. La API la guarda con
   `completada: null` (bug #5 de la API).
2. En `/dashboard`, ninguna lista (toggle "Mostrar solo completadas") muestra
   esa tarea.
3. Breakpoint en el `filter`. Mostrar en consola:
   ```javascript
   null == true    // false
   null == false   // false  (!)
   ```

**Fix:**
- Normalizar la data al recibirla.
- O usar `!!t.completada` explicito.

### JS-5 — `async` sin `await`

**Demo:**
1. Recargar `/dashboard`. La tabla muestra "Cargando..." y se queda asi.
2. Console: `TypeError: data.forEach is not a function` (o similar).
3. Breakpoint en `const data = fetch(...).then(...)`.
4. Inspeccionar `data`: es una `Promise { <pending> }`, no la lista.
5. Step Over. Mostrar que `renderTabla(data)` recibe la Promise.

**Fix:**
```javascript
const data = await fetch('/api/tareas').then(r => r.json());
```

### JS-6 — `innerHTML +=` en loop

**Demo:**
1. Este bug es LATENTE en este ejemplo. Para que se vea:
   a. Enganchar un event listener a un `<tr>` existente (por ej. on hover).
   b. Recargar la tabla → los listeners ya no funcionan.
2. Como demo conceptual, mostrar en DevTools la pestana **Performance**:
   grabar mientras se ejecuta `renderTabla` y mostrar el costo de reparsear
   el HTML en cada iteracion.

**Fix:**
- Construir un string completo y asignarlo una sola vez:
  ```javascript
  let html = '';
  for (const t of tareas) html += `<tr>...</tr>`;
  tbody.innerHTML = html;
  ```
- O usar `document.createElement` y `appendChild`.

---

## Tips transversales

- **Console.log() con objetos:** logear `obj` muestra una "snapshot" en algunos
  navegadores pero un "live view" en otros. Si en el momento de hacer click se
  ve un valor distinto al esperado, probar `console.log(JSON.stringify(obj))`.
- **Sources → Pause on exceptions** ({||}): hace que el debugger se detenga en
  TODA excepcion lanzada (similar al "Raised Exceptions" de Python).
- **Network tab:** util para ver el body real de los requests/responses. Mostrar
  el filtro `XHR/Fetch` y como ver el `Request Payload` y la `Response`.
- **Console → "Live expression"** (icono del ojo): muestra el valor de una
  expresion actualizandose en tiempo real. Util para variables que cambian.
