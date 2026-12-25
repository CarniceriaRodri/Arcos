import os, time, hashlib, hmac
from flask import Flask, request, session, redirect, url_for, send_from_directory, abort, render_template_string
from werkzeug.utils import safe_join

ROOT = os.path.dirname(os.path.abspath(__file__))
PASSWORD_HASH = os.environ["ACCESS_PASSWORD_HASH"]
EXPIRES_AT = int(os.environ["EXPIRES_AT"])
app = Flask(__name__)
app.secret_key = os.environ["SESSION_SECRET"]
app.config.update(SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SECURE=True, SESSION_COOKIE_SAMESITE="Lax", PERMANENT_SESSION_LIFETIME=86400)

LOGIN = """<!doctype html><html lang="es"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Acceso privado · Arcos 3D</title><body style="font:16px system-ui;max-width:380px;margin:15vh auto;padding:24px;background:#eef2f4;color:#172c3b"><h2>Arcos 3D · acceso privado</h2><p>Introduce la contraseña para abrir la copia temporal.</p>{% if error %}<p style="color:#b22">Contraseña incorrecta.</p>{% endif %}<form method="post"><input name="password" type="password" required autofocus style="padding:12px;width:94%;margin:8px 0"><button style="padding:12px 18px">Entrar</button></form><small>Acceso temporal de 24 horas.</small></body></html>"""

def valid_password(value):
    try:
        algorithm, salt, expected = PASSWORD_HASH.split("$", 2)
        if algorithm != "pbkdf2_sha256":
            return False
        actual = hashlib.pbkdf2_hmac("sha256", value.encode(), salt.encode(), 310000).hex()
        return hmac.compare_digest(actual, expected)
    except Exception:
        return False

@app.before_request
def guard():
    if int(time.time()) >= EXPIRES_AT:
        abort(410, "Este enlace temporal ha caducado.")
    if request.endpoint in ("login", "health"):
        return
    if not session.get("authenticated"):
        return redirect(url_for("login", next=request.path))

@app.get("/health")
def health():
    return {"ok": True, "expires_at": EXPIRES_AT}

@app.route("/acceso", methods=["GET", "POST"])
def login():
    error = False
    if request.method == "POST":
        if valid_password(request.form.get("password", "")):
            session.clear()
            session.permanent = True
            session["authenticated"] = True
            target = request.args.get("next", "/")
            if not target.startswith("/") or target.startswith("//"):
                target = "/"
            return redirect(target)
        error = True
    return render_template_string(LOGIN, error=error)

@app.get("/salir")
def logout():
    session.clear()
    return redirect(url_for("login"))

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def assets(path):
    if path == "":
        path = "index.html"
    if path.startswith(".") or "/." in path or path.startswith(".."):
        abort(404)
    target = safe_join(ROOT, path)
    if not target or not os.path.isfile(target):
        abort(404)
    return send_from_directory(ROOT, path)
