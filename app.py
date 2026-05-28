"""Entry point del frontend Flask con bugs en Python y en JavaScript."""
from flask import Flask

from flask_debugging_example_web.routes.tareas import tareas_bp


app = Flask(__name__)
app.secret_key = 'flask-debugging-example-web'
app.register_blueprint(tareas_bp)


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
