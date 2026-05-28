"""
Rutas del frontend.

BUG #PY-2 (en `index`): cuando la lista de tareas viene del cliente con un
filtro de prioridad, se mezclan tipos:
    - request.args.get('prioridad') es siempre string ('1', '2', '3').
    - t['prioridad'] viene como int desde la API.
    -> la comparacion t['prioridad'] == prioridad nunca matchea.
"""
from flask import Blueprint, render_template, request, jsonify

from flask_debugging_example_web.services import api


tareas_bp = Blueprint('tareas', __name__)


@tareas_bp.route('/')
def index():
    """Pagina principal: lista de tareas con filtros del lado del servidor."""
    tareas = api.listar_tareas() or []

    prioridad = request.args.get('prioridad')
    if prioridad:
        # BUG #PY-2: comparacion string vs int.
        tareas = [t for t in tareas if t['prioridad'] == prioridad]

    return render_template('index.html', tareas=tareas, prioridad_actual=prioridad)


@tareas_bp.route('/dashboard')
def dashboard():
    """Dashboard: corre 100% en el browser con fetch + JS. Tiene bugs en el JS."""
    return render_template('dashboard.html')


# ----------------------------------------------------------------------
# Endpoints AJAX que consumen los JS del frontend.
# Estos forwardean a la API, pero filtramos/transformamos del lado del
# frontend para tener mas "superficie" para debuggear.
# ----------------------------------------------------------------------

@tareas_bp.route('/api/tareas')
def api_tareas():
    tareas = api.listar_tareas() or []
    return jsonify(tareas)


@tareas_bp.route('/api/stats')
def api_stats():
    import requests as _req
    r = _req.get(f'{api.API_BASE_URL}/tareas/stats', timeout=5)
    return jsonify(r.json()), r.status_code
