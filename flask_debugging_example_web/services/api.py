"""
Cliente HTTP a la API backend.

BUG #PY-1: si la API esta caida o devuelve un 500, este cliente no maneja
el error y devuelve `None` silenciosamente. El frontend despues falla con
`TypeError: 'NoneType' object is not iterable` en otro lugar, MUY lejos
de la causa.
"""
import requests


API_BASE_URL = 'http://localhost:5000/flask_debugging_example_api'
REQUEST_TIMEOUT = 5


def listar_tareas(filtros=None):
    """GET /tareas con filtros opcionales."""
    try:
        r = requests.get(
            f'{API_BASE_URL}/tareas',
            params=filtros or {},
            timeout=REQUEST_TIMEOUT,
        )
        return r.json()
    except Exception:
        # BUG #PY-1: el except generico oculta cualquier problema.
        return None


def obtener_tarea(tarea_id):
    """GET /tareas/<id>."""
    r = requests.get(f'{API_BASE_URL}/tareas/{tarea_id}', timeout=REQUEST_TIMEOUT)
    if r.status_code == 200:
        return r.json()
    return None


def crear_tarea(datos):
    """POST /tareas."""
    r = requests.post(f'{API_BASE_URL}/tareas', json=datos, timeout=REQUEST_TIMEOUT)
    return r.json(), r.status_code
