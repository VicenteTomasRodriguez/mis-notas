/*
  Ramos y ponderaciones (sacadas de los syllabus en /syllabus).
  Para agregar un ramo, copia un bloque y edítalo. No hace falta tocar index.html.

  evaluaciones : componentes con "peso" (relativo; se normaliza solo).
                 "notas": cantidad de casillas que se promedian.
                 "agregable": permite añadir o quitar casillas.
                 "items": sub-evaluaciones con su propio peso.
  examen       : { peso } = % de la nota final. El resto es la nota de presentación.
  eximicion    : { minima, auto?, nota }
  repechaje    : { nombre, desde, hasta }  (si se aprueba, nota final 4,0)
  asistencia   : { minima, tipo: "tope" | "literatura" }  (tope = nota máxima 3,9)
  redondearNPE : redondea la nota de presentación a un decimal antes del examen.
                 (El promedio de varias notas de un mismo componente siempre se redondea a 1 decimal; una nota sola no.)
*/
window.RAMOS = [
  {
    id: "CORE302", nombre: "CORE: Ciencias", semestre: "2026-2", creditos: 4, color: "#00c2ff",
    unidadPeso: "de la presentación",
    evaluaciones: [
      { id: "pp", nombre: "Pruebas parciales", peso: 30, notas: 2, etiqueta: "Prueba" },
      { id: "ti", nombre: "Trabajo de investigación", peso: 25, items: [
        { id: "esc", nombre: "Informe escrito", peso: 12.5, notas: 1 },
        { id: "oral", nombre: "Presentación oral", peso: 12.5, notas: 1 } ] },
      { id: "part", nombre: "Participación en clases", peso: 35, notas: 3, etiqueta: "Parcial" },
      { id: "act", nombre: "Actividades en clases", peso: 10, notas: 1, agregable: true, etiqueta: "Actividad" }
    ],
    examen: { peso: 25 },
    eximicion: { minima: 5.5, nota: "Requiere estar en el 20% superior del curso y tener presentación ≥ 5,5." },
    asistencia: { minima: 80, tipo: "tope" },
    reglas: [
      "Asistencia mínima 80%; bajo eso la nota final queda como máximo en 3,9.",
      "El examen no es reprobatorio.",
      "Una prueba parcial recuperada (autorizada por Pregrado) se reemplaza con el examen.",
      "Actividad en clases sin justificar: 1,0. Si está justificada, se quita del promedio (borra la casilla)."
    ]
  },
  {
    id: "CORE202", nombre: "CORE: Literatura y Humanidades II", semestre: "2026-2", creditos: 5, color: "#ffd60a",
    unidadPeso: "de la nota final",
    evaluaciones: [
      { id: "at", nombre: "Análisis de texto", peso: 30, notas: 8, agregable: true, etiqueta: "Análisis" },
      { id: "te", nombre: "Trabajo escrito en clases", peso: 15, notas: 1 },
      { id: "part", nombre: "Participación en clases", peso: 30, notas: 3, agregable: true, etiqueta: "Parcial" }
    ],
    examen: { peso: 25 },
    eximicion: { minima: 1.0, nota: "Se exime el 20% con mejor presentación (máximo 5 personas)." },
    repechaje: { nombre: "Examen de repechaje", desde: 3.5, hasta: 3.9 },
    asistencia: { minima: 80, reprueba: 65, tipo: "literatura" },
    reglas: [
      "Asistencia mínima 80%. Entre 65% y 79% hay que aprobar el repechaje; bajo 65% se reprueba.",
      "Repechaje también con nota final entre 3,5 y 3,9: si se aprueba, queda en 4,0.",
      "El examen no es reprobatorio."
    ]
  },
  {
    id: "TICS314", nombre: "Fundamentos de Ciencias de Datos", semestre: "2026-2", creditos: 6, color: "#2e7bff",
    unidadPeso: "de la NPE",
    redondearNPE: true,
    evaluaciones: [
      { id: "tp", nombre: "Trabajo práctico", peso: 15, notas: 1 },
      { id: "p1", nombre: "Prueba 1", peso: 25, notas: 1 },
      { id: "p2", nombre: "Prueba 2", peso: 25, notas: 1 },
      { id: "pc", nombre: "Controles", peso: 20, notas: 2, etiqueta: "Control" },
      { id: "lec", nombre: "Laboratorios", peso: 15, notas: 1, agregable: true, etiqueta: "Lab" }
    ],
    examen: { peso: 30 },
    eximicion: {
      minima: 4.5,
      auto: { presentacion: 5.0, minimoEn: ["p1", "p2"], notaMinima: 4.0 },
      nota: "Automática con NPE ≥ 5,0 y P1, P2 ≥ 4,0. Con NPE ≥ 4,5 también si estás en el 20% superior (marca la casilla). Debes haber rendido P1 y P2."
    },
    reglas: [
      "Si te eximes, la nota final es la NPE.",
      "Control justificado: se reemplaza por la prueba correspondiente. Prueba justificada: por el examen.",
      "Máximo 2 inasistencias justificadas a evaluaciones; el resto se califica con 1,0."
    ]
  },
  {
    id: "MAT208", nombre: "Ecuaciones Diferenciales", semestre: "2026-2", creditos: 6, color: "#ffab00",
    unidadPeso: "de la nota final",
    evaluaciones: [
      { id: "np", nombre: "Pruebas", peso: 70, notas: 3, etiqueta: "Prueba" },
      { id: "nc", nombre: "Controles", peso: 15, notas: 3, etiqueta: "Control" },
      { id: "pr", nombre: "Proyecto", peso: 15, notas: 1 }
    ],
    repechaje: { nombre: "Examen recuperativo", desde: 3.5, hasta: 3.9 },
    reglas: [
      "Con nota final entre 3,5 y 3,9 puedes rendir el examen recuperativo: si apruebas, quedas con 4,0.",
      "Control, prueba o proyecto con ausencia justificada: se reemplaza con el examen recuperativo."
    ]
  },
  {
    id: "FIS301", nombre: "Física III", semestre: "2026-2", creditos: 6, color: "#6d6bff",
    unidadPeso: "de la nota final",
    evaluaciones: [
      { id: "p", nombre: "Pruebas", peso: 65, notas: 3, etiqueta: "Prueba" },
      { id: "l", nombre: "Laboratorios", peso: 25, notas: 3, etiqueta: "Lab" },
      { id: "t", nombre: "Actividades de consolidación (T)", peso: 10, notas: 1 }
    ],
    asistencia: { minima: 50, tipo: "tope" },
    reglas: [
      "Asistencia a cátedra mínima 50%; bajo eso la nota final es como máximo 3,9.",
      "Informe de laboratorio atrasado (hasta 5 días hábiles): nota máxima 5,0.",
      "Prueba con ausencia justificada: se rinde la prueba recuperativa (ingresa esa nota en su lugar)."
    ]
  }
];
