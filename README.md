# Flask Debugging Example - Web

> **Aviso:** frontend didactico con bugs en Python **y** en JavaScript, pensado
> para practicar el debugger del IDE (backend) y el de Chrome DevTools (cliente).

## Motivacion

Frontend Flask que consume la API de `flask-debugging-example-api`. Tiene:

- Una **pagina server-rendered** (`/`) con un bug clasico en el filtro de Python.
- Un **dashboard** (`/dashboard`) que se arma 100% con JavaScript en el browser:
  6 bugs distintos en `static/js/dashboard.js`.

Esto permite mostrar como se debuggea **a ambos lados** de la frontera
cliente/servidor.

## Estructura

```
flask-debugging-example-web/
├── app.py
├── requirements.txt
├── flask_debugging_example_web/
│   ├── routes/
│   │   └── tareas.py                   # /, /dashboard, /api/tareas, /api/stats
│   └── services/
│       └── api.py                      # Cliente HTTP al backend (con un bug)
├── templates/
│   ├── base.html
│   ├── index.html                      # Lista server-rendered
│   └── dashboard.html                  # Lista cliente-rendered (JS)
└── static/
    ├── css/styles.css
    └── js/dashboard.js                 # 6 BUGS para Chrome DevTools
```

## Setup

**Opcion A — script automatico (recomendado):**

```bash
setup_virtualenv.bat        # Windows
./setup_virtualenv.sh       # Linux/macOS
```

Tambien estan `setup_pipenv.bat` / `.sh` si preferis pipenv.

**Opcion B — manual:**

```bash
python -m venv .venv
.venv\Scripts\activate           # Windows
source .venv/bin/activate        # Linux/macOS
pip install -r requirements.txt
```

## Correr

**Pre-requisito:** la API de [`flask-debugging-example-api`](../flask-debugging-example-api)
debe estar levantada en el puerto 5000.

**Sin debugger:**

```bash
flask --app app.py run --host=0.0.0.0 --port=5001
```

**Con debugger:**

- **Backend (Python):** abrir `app.py` en VS Code y presionar **F5** → seleccionar
  **"Python Debugger: Debug Python File"**. Asegurarse de tener `FLASK_DEBUG=1`
  para activar tambien el debugger de Werkzeug en el browser.
- **Frontend (JavaScript):** abrir `http://localhost:5001/dashboard` en Chrome
  y usar **F12** → pestana **Sources** para poner breakpoints en
  `static/js/dashboard.js`. Tambien se puede agregar `debugger;` en el JS para
  que se detenga automaticamente al pasar por esa linea (mientras DevTools este abierto).

## Paginas

| Ruta             | Renderizado | Bugs                                                    |
|------------------|-------------|---------------------------------------------------------|
| `/`              | Server (Jinja) | 2 bugs en Python (PY-1: cliente HTTP, PY-2: filtro)  |
| `/dashboard`     | Cliente (JS)   | 6 bugs en JS                                         |

## Bugs intencionales

### Python (2)

| # | Donde                          | Sintoma                                                          |
|---|--------------------------------|------------------------------------------------------------------|
| PY-1 | `services/api.py::listar_tareas` | Errores HTTP se tragan silenciosamente → el frontend explota lejos de la causa |
| PY-2 | `routes/tareas.py::index`       | Filtro `?prioridad=1` no devuelve ninguna tarea                   |

### JavaScript (6)

| # | Donde                          | Sintoma                                                          |
|---|--------------------------------|------------------------------------------------------------------|
| JS-1 | `dashboard.js` (top)            | `getElementById(...).addEventListener` rompe si el script se mueve al `<head>` |
| JS-2 | `cargarStats`                   | API caida → la pagina muestra "undefined" en vez de un error claro |
| JS-3 | `renderBotones`                 | Todos los botones logean el ID de la ultima tarea (`var` en loop)  |
| JS-4 | `mostrarSoloCompletadas`        | Tareas con `completada: null` no aparecen en ningun filtro         |
| JS-5 | `cargarTareas`                  | `data.forEach is not a function` (falto `await`)                  |
| JS-6 | `renderTabla`                   | `innerHTML +=` en loop pierde event listeners (latente)            |

Ver [`INSTRUCTOR.md`](INSTRUCTOR.md) para el detalle y soluciones.

## Como debuggear el JS desde el browser

1. Abrir `http://localhost:5001/dashboard` en Chrome.
2. **F12** → pestana **Sources**.
3. En la sidebar izquierda: `localhost:5001` → `static` → `js` → `dashboard.js`.
4. Click en el numero de linea para poner breakpoints.
5. Recargar (Ctrl+R). El debugger se detiene.
6. Inspeccionar variables (hover sobre el nombre, o panel **Scope**).
7. Pestana **Console** mientras el debugger esta detenido: evaluar expresiones
   con el contexto del breakpoint.

**Tip:** el statement `debugger;` en el codigo hace que el browser se detenga
automaticamente al pasar por esa linea, **siempre que DevTools este abierto**.
Es como un breakpoint pero embebido en el codigo.

## Ver tambien

- [`flask-debugging-example-api`](../flask-debugging-example-api) — el backend
  que consume este frontend.
- [`INSTRUCTOR.md`](INSTRUCTOR.md) — soluciones.
