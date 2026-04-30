# Laboratorio de Pensamiento Científico

Aplicación web educativa interactiva para explorar escalas, comparaciones y modelos matemáticos sin convertir el proceso en una calculadora automática.

## Cómo usar

La app carga módulos, misiones y constantes desde archivos JSON. Para evitar restricciones del navegador al leer archivos locales, ejecútala con un servidor estático:

```bash
cd laboratorio-cientifico
python -m http.server 8000
```

Luego abre `http://localhost:8000`.

## Filosofía pedagógica

Cada misión sigue esta secuencia:

1. Predicción obligatoria.
2. Guía paso a paso con relaciones, operaciones y pistas.
3. Comparación con el modelo matemático.
4. Experiencia real.
5. Modo funciones para explorar variación.

La comparación permanece bloqueada hasta que el estudiante registra una predicción y recorre la guía.

## Escalabilidad

- Nuevos módulos: editar `data/modulos.json` y agregar un JSON en `data/misiones/`.
- Nuevas misiones: agregar objetos al archivo de misiones del módulo.
- Temas visuales: crear un CSS en `css/themes/` y referenciarlo en el módulo.
- Futuro contenido estudiantil: usar `student-creations/` como zona de prototipos JSON o cargas.
