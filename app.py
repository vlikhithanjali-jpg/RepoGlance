"""Root WSGI entrypoint so `gunicorn app:app` and `gunicorn backend.app:app` both work."""

import os
from backend.app import app

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    app.run(host="0.0.0.0", port=port, debug=False)
