# Chuzy — Web Asistente 3D (`web-asistente`)

Sitio web interactivo y responsive desarrollado con **HTML5, CSS3, JavaScript (ES Modules), Canvas 2D y Three.js**, pensado como página de presentación e interacción 3D del asistente personal **Chuzy** ([`looi-voice-assistant`](https://github.com/Hardcode275/looi-voice-assistant)).

Funciona como un **sitio estático puro** (sin dependencias externas en runtime ni procesos de compilación) y mantiene sincronizadas en tiempo real las expresiones faciales, los colores neón y la vestimenta de Chuzy.

---

## ✨ Características principales

- **Robot Chuzy 3D interactivo (`Three.js`):**
  - Carcasa minimalista limpia de escritorio con rotación libre 360° al arrastrar, seguimiento de puntero y botones rápidos (`🔊 Hablar`, `✨ Saludar`, `↺ Vista`).
  - Coreografía automática al hacer scroll por secciones y ventana flotante acoplada (*dock* inferior derecho en escritorio y tablet horizontal `>= 1024px`).
  - Anillo base, orejeras laterales luminosas y nube de partículas orbitales que cambian de color en tiempo real.
- **Motor OLED 1:1 (`face-engine.js`):**
  - Renderiza el rostro de Chuzy en tiempo real sobre la pantalla del modelo 3D, en el espejo OLED del estudio y en las 19 tarjetas animadas de la galería.
  - Incluye línea orbital punteada y arco sólido continuo para el modo Pomodoro.
- **Estudio de personalización (`#personaliza`):**
  - **8 colores de ojos y neón:** `#00E5FF`, `#38FF8C`, `#B066FF`, `#FF4FA3`, `#FFB020`, `#FF5252`, `#4D8DFF`, `#F2F7FF`.
  - **4 acabados de carcasa 3D:** Obsidiana, Oliva Retro, Violeta Mate y Titanio Claro.
  - **Vestimenta 2D/3D:** 8 sombreros (`Gorra`, `Copa`, `Gorro`, `Corona`, `Mago`, `Vaquero`, `Boina`, `Fiesta`) y 8 bigotes (`Manillar`, `Clásico`, `Morsa`, `Fino`, `Imperial`, `Dalí`, `Vikingo`, `Bigotes`).
- **Galería de 19 gestos (`#gestos`):**
  - Filtro por categoría (`Todos`, `Alegres`, `Reacciones`, `Estados`): `Feliz`, `Risa`, `Enamorado`, `Deslumbrado`, `Genial`, `Complicidad`, `Seguro`, `Curioso`, `Escéptico`, `Oops`, `Vergüenza`, `Sorpresa`, `Shock`, `Mareado`, `Dormido`, `Enfado`, `Tristeza`, `Pensando` (con nube flotante externa al óvalo) y `Escuchando`.
- **Responsive para todo tipo de dispositivos:**
  - Navegación móvil con cajón desplegable (`☰`) en pantallas `< 1024px`.
  - Cámara 3D adaptativa según la relación de aspecto, tarjetas 2× en móvil para la galería de gestos, cero desbordamiento horizontal y soporte para `prefers-reduced-motion`.

---

## 📁 Estructura del proyecto

```text
web-asistente/
├── index.html                  # Estructura principal de secciones y controles
├── styles.css                  # Estilos oscuros/crema, animaciones 3D y media queries
├── app.js                      # Escena Three.js, coreografía de scroll, eventos e UI
├── face-engine.js              # Motor Canvas OLED compartido (19 gestos, sombreros y bigotes)
├── vendor/
│   └── three.module.min.js     # Copia local de Three.js (sin depender de CDNs externos)
└── README.md
```

---

## 🚀 Cómo probarlo en local

Al usar módulos ES (`type="module"`), debes abrirlo mediante un servidor HTTP local (no directamente con `file://`):

```bash
# Opción 1: con Python
python -m http.server 8090 --bind 127.0.0.1

# Opción 2: con Node.js
npx serve -l 8090 .
```

Luego abre `http://127.0.0.1:8090` en tu navegador.

---

## ☁️ Despliegue gratuito en Render (Static Site) o GitHub Pages

Este repositorio no requiere Node, Python ni servidor backend para publicarse.

### Render (`Static Site` — $0/mes)
1. En Render haz clic en **`+ New` → `Static Site`** *(no uses `Web Service`)*.
2. Conecta el repositorio `Hardcode275/web-asistente` en la rama `main`.
3. Configura:
   - **Build Command:** *(vacío)*
   - **Publish Directory:** `.`
4. Haz clic en **Deploy Static Site**.

### GitHub Pages
1. Ve a **Settings → Pages** en este repositorio.
2. En **Build and deployment**, selecciona **Deploy from a branch** → rama `main`, carpeta `/ (root)` y guarda.

---

## 🔗 Proyecto relacionado

- **Asistente de voz Chuzy (FastAPI + WebSockets + Multi-LLM + TTS):** https://github.com/Hardcode275/looi-voice-assistant
