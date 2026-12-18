# Actualizar la actividad

Desde la raíz del perfil, ejecuta `uv run --no-project tools/actividad.py`. El programa lee el último gráfico de `assets/contribution-dashboard.svg` y utiliza la fecha de su último commit. Hazlo después de sincronizar el repositorio. Si falta el gráfico original, reproduce la copia incluida del 18 de diciembre de 2026.

Para indicar la fecha del último día representado de forma explícita, usa `uv run --no-project tools/actividad.py tools/actividad-base.svg 2026-12-18` con tu archivo y fecha. El formato esperado es el del gráfico de RiverFlow96, basado en Platane/snk. El programa genera las versiones de escritorio y móvil, con y sin animación, sin subir archivos ni ejecutar GitHub Actions.
