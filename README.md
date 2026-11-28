# Intern Match AI

Intern Match AI is an internship discovery and matching project with a FastAPI backend, a static web interface, and a Next.js frontend.

## Static web app

```powershell
cd "Landing Page"
C:/Users/shubh/AppData/Local/Python/pythoncore-3.11-64/python.exe -m pip install -r requirements.txt
C:/Users/shubh/AppData/Local/Python/pythoncore-3.11-64/python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

In a second terminal:

```powershell
cd "Landing Page"
C:/Users/shubh/AppData/Local/Python/pythoncore-3.11-64/python.exe -m http.server 3000 --bind 127.0.0.1
```

Open `http://127.0.0.1:3000/index-new.html`. API documentation is available at `http://127.0.0.1:8000/docs`.
