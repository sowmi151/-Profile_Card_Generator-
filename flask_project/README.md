# User Profile Card Generator

**VirtualWorks – Full Stack Development Task 2**

A dreamy moonlit sakura glassmorphism web application that collects user profile details, validates them on a **Python Flask** backend via `POST /profile` (JSON body), and renders the generated profile card safely using `textContent` (never `innerHTML`).

## Features
- Two-page flow: `index.html` (form) and `card.html` (generated profile card)
- Full-bleed moonlit sakura dreamscape with seamlessly blended transparent anime characters
- Server-side Flask validation: required fields, `MAX_BIO_LENGTH = 160`, and `https://`-only image URLs
- Clear HTTP `400` JSON errors displayed inline below the relevant inputs
- XSS-safe plain-text rendering (`<b>hi</b>` renders literally as `<b>hi</b>`)
- Smooth floating cherry blossom petals, twinkling stars, and responsive layout
- Automated test script (`check_profile.py` + `test_inputs.json`)

## Technologies Used
- **Frontend:** HTML5, CSS3 (Glassmorphism), Vanilla JavaScript (`fetch`, `sessionStorage`, `textContent`)
- **Backend:** Python 3, Flask, JSON REST API

## Folder Structure
```text
flask_project/
├── app.py
├── requirements.txt
├── check_profile.py
├── test_inputs.json
├── README.md
├── screenshots/
└── static/
    ├── index.html
    ├── card.html
    ├── style.css
    ├── card.css
    ├── app.js
    ├── card.js
    └── images/
        ├── anime-background.webp
        ├── anime-boy.png
        ├── anime-girl.png
        ├── anime-girl-card.png
        ├── anime-chibi.png
        └── decorations/
            ├── butterfly-glow.png
            └── sleeping-cat.png
```

## How to Run in VS Code (Windows)
1. Install **Python 3.10+** from [python.org](https://www.python.org/downloads/) (check **Add Python to PATH** during setup).
2. Open the `flask_project` folder in VS Code.
3. Open a terminal (`Ctrl + ~`) and create a virtual environment:
   ```powershell
   python -m venv venv
   venv\Scripts\activate
   ```
4. Install Flask:
   ```powershell
   pip install -r requirements.txt
   ```
5. Run the Flask server:
   ```powershell
   python app.py
   ```
6. Open `http://127.0.0.1:5000` in your browser.
7. Run the automated verification checks in a second terminal while Flask is running:
   ```powershell
   python check_profile.py
   ```

> **Note:** Check `MAX_BIO_LENGTH` in `app.py` and `static/app.js` against your original VirtualWorks starter ZIP if it specifies a different bio character limit.
