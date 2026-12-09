/**
 * careers.js
 * Catálogo de planes de estudio precargados para selección directa (sin necesidad de OCR).
 * Se pueden agregar más carreras siguiendo la misma estructura JSON.
 */

const CAREERS_CATALOG = [
  {
    id: 'icd_2024',
    carrera: 'Ingeniería en Ciencia de Datos',
    facultad: 'Facultad de Ciencias de la Computación',
    creditos_basico: 126,
    creditos_formativo_min: 171,
    creditos_formativo_max: 195,
    materias: [
      { id: 'ALG_SUP', nombre: 'Álgebra Superior Aplicada', semestre: 1, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: [] },
      { id: 'FUND_MAT', nombre: 'Fundamentos de Matemáticas', semestre: 1, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: [] },
      { id: 'INTRO_CD', nombre: 'Introducción a la Ciencia de Datos', semestre: 1, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: [] },
      { id: 'PROG_BAS', nombre: 'Programación Básica', semestre: 1, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: [] },
      { id: 'INTRO_FGU', nombre: 'Introducción a la Formación General Universitaria', semestre: 1, nivel: 'Básico', creditos: 4, horas: { teoria: 1, lab: 2, indep: 16 }, prerrequisitos: [] },
      { id: 'INGLES_1', nombre: 'Inglés I', semestre: 1, nivel: 'Básico', creditos: 4, horas: { teoria: 2, lab: 2, indep: 0 }, prerrequisitos: [] },

      { id: 'ALG_LIN', nombre: 'Álgebra Lineal con Aplicaciones', semestre: 2, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['ALG_SUP'] },
      { id: 'CALC_DIF', nombre: 'Cálculo Diferencial con Aplicaciones', semestre: 2, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['FUND_MAT'] },
      { id: 'ETICA_CD', nombre: 'Ética para la Ciencia de Datos', semestre: 2, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['INTRO_CD'] },
      { id: 'PROG_AVA', nombre: 'Programación Avanzada', semestre: 2, nivel: 'Básico', creditos: 6, horas: { teoria: 2, lab: 3, indep: 0 }, prerrequisitos: ['PROG_BAS'] },
      { id: 'FGD', nombre: 'Formación General Disciplinaria', semestre: 2, nivel: 'Básico', creditos: 4, horas: { teoria: 1, lab: 2, indep: 16 }, prerrequisitos: ['INTRO_FGU'] },
      { id: 'INGLES_2', nombre: 'Inglés II', semestre: 2, nivel: 'Básico', creditos: 4, horas: { teoria: 2, lab: 2, indep: 0 }, prerrequisitos: ['INGLES_1'] },

      { id: 'MAT_DISC', nombre: 'Matemáticas Discretas y sus Aplicaciones', semestre: 3, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['ALG_LIN'] },
      { id: 'CALC_INT', nombre: 'Cálculo Integral con Aplicaciones', semestre: 3, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['CALC_DIF'] },
      { id: 'LOG_MAT', nombre: 'Lógica Matemática Aplicada', semestre: 3, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['ETICA_CD'] },
      { id: 'EST_DATOS', nombre: 'Estructuras de Datos y sus Aplicaciones', semestre: 3, nivel: 'Básico', creditos: 6, horas: { teoria: 2, lab: 3, indep: 0 }, prerrequisitos: ['PROG_AVA'] },
      { id: 'INGLES_3', nombre: 'Inglés III', semestre: 3, nivel: 'Básico', creditos: 4, horas: { teoria: 2, lab: 2, indep: 0 }, prerrequisitos: ['INGLES_2'] },

      { id: 'PROB_EST', nombre: 'Probabilidad y Estadística', semestre: 4, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['MAT_DISC'] },
      { id: 'EC_DIF', nombre: 'Ecuaciones Diferenciales', semestre: 4, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['CALC_INT'] },
      { id: 'LENG_AUT', nombre: 'Lenguajes Formales y Autómatas', semestre: 4, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['LOG_MAT'] },
      { id: 'BD', nombre: 'Bases de Datos', semestre: 4, nivel: 'Básico', creditos: 6, horas: { teoria: 2, lab: 3, indep: 0 }, prerrequisitos: ['EST_DATOS'] },
      { id: 'ING_SOFT_1', nombre: 'Ingeniería de Software I', semestre: 4, nivel: 'Básico', creditos: 6, horas: { teoria: 2, lab: 3, indep: 0 }, prerrequisitos: ['PROG_AVA'] },
      { id: 'INGLES_4', nombre: 'Inglés IV', semestre: 4, nivel: 'Básico', creditos: 4, horas: { teoria: 2, lab: 2, indep: 0 }, prerrequisitos: ['INGLES_3'] },

      { id: 'EST_CD', nombre: 'Estadística para Ciencia de Datos', semestre: 5, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['PROB_EST'] },
      { id: 'SIS_OP_1', nombre: 'Sistemas Operativos I', semestre: 5, nivel: 'Formativo', creditos: 6, horas: { teoria: 2, lab: 3, indep: 0 }, prerrequisitos: ['EST_DATOS'] },
      { id: 'ANALISIS_ALG', nombre: 'Análisis y Diseño de Algoritmos', semestre: 5, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['LENG_AUT'] },
      { id: 'BD_AVA', nombre: 'Bases de Datos Avanzadas', semestre: 5, nivel: 'Formativo', creditos: 6, horas: { teoria: 2, lab: 3, indep: 0 }, prerrequisitos: ['BD'] },
      { id: 'DES_WEB', nombre: 'Desarrollo de Aplicaciones Web', semestre: 5, nivel: 'Formativo', creditos: 6, horas: { teoria: 2, lab: 3, indep: 0 }, prerrequisitos: ['ING_SOFT_1'] },
      { id: 'FGP', nombre: 'Formación General Profesional', semestre: 5, nivel: 'Formativo', creditos: 4, horas: { teoria: 1, lab: 2, indep: 16 }, prerrequisitos: ['FGD'] },

      { id: 'EST_AVA_CD', nombre: 'Estadística Avanzada para Ciencia de Datos', semestre: 6, nivel: 'Formativo', creditos: 6, horas: { teoria: 2, lab: 3, indep: 0 }, prerrequisitos: ['EST_CD'] },
      { id: 'MINERIA_DATOS', nombre: 'Minería de Datos', semestre: 6, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['BD_AVA', 'EC_DIF'] },
      { id: 'SERV_WEB', nombre: 'Servicios Web', semestre: 6, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['DES_WEB'] },
      { id: 'APREND_AUTO', nombre: 'Aprendizaje Automático', semestre: 6, nivel: 'Formativo', creditos: 7, horas: { teoria: 2, lab: 3, indep: 16 }, prerrequisitos: ['EST_CD', 'ANALISIS_ALG'] },
      { id: 'PROC_MULTI', nombre: 'Procesamiento Multimodal', semestre: 6, nivel: 'Formativo', creditos: 7, horas: { teoria: 2, lab: 3, indep: 16 }, prerrequisitos: ['BD', 'SIS_OP_1'] },
      { id: 'OPT_1', nombre: 'Optativa I', semestre: 6, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: [], es_optativa_disciplinar: true },

      { id: 'MOD_SIM', nombre: 'Modelado y Simulación', semestre: 7, nivel: 'Formativo', creditos: 6, horas: { teoria: 2, lab: 3, indep: 0 }, prerrequisitos: ['EST_AVA_CD'] },
      { id: 'PROG_PAR', nombre: 'Programación Paralela y Distribuida', semestre: 7, nivel: 'Formativo', creditos: 6, horas: { teoria: 2, lab: 3, indep: 0 }, prerrequisitos: ['SIS_OP_1'] },
      { id: 'PLN', nombre: 'Procesamiento de Lenguaje Natural', semestre: 7, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['APREND_AUTO'] },
      { id: 'WEB_SEM', nombre: 'Web Semántica', semestre: 7, nivel: 'Formativo', creditos: 6, horas: { teoria: 2, lab: 3, indep: 0 }, prerrequisitos: ['SERV_WEB'] },
      { id: 'VIS_INFO', nombre: 'Visualización de la Información', semestre: 7, nivel: 'Formativo', creditos: 7, horas: { teoria: 2, lab: 3, indep: 16 }, prerrequisitos: ['MINERIA_DATOS'] },

      { id: 'TEO_OPT', nombre: 'Teoría y Técnicas de Optimización', semestre: 8, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['PROG_PAR'] },
      { id: 'REDES_NEU', nombre: 'Redes Neuronales', semestre: 8, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['PLN'] },
      { id: 'VINC_SOC', nombre: 'Vinculación e Integración Social', semestre: 8, nivel: 'Formativo', creditos: 4, horas: { teoria: 0, lab: 0, indep: 0 }, prerrequisitos: [], requisito_creditos_porcentaje: 70 },
      { id: 'GEST_PROY', nombre: 'Gestión de Proyectos Innovadores', semestre: 8, nivel: 'Formativo', creditos: 5, horas: { teoria: 1, lab: 2, indep: 32 }, prerrequisitos: ['FGP'] },
      { id: 'COMP_NUBE', nombre: 'Cómputo en la Nube', semestre: 8, nivel: 'Formativo', creditos: 7, horas: { teoria: 2, lab: 3, indep: 16 }, prerrequisitos: ['SERV_WEB'] },

      { id: 'OPT_MULTIOBJ', nombre: 'Optimización Multiobjeto', semestre: 9, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['TEO_OPT'] },
      { id: 'PRACT_PROF', nombre: 'Práctica Profesional', semestre: 9, nivel: 'Formativo', creditos: 15, horas: { teoria: 0, lab: 0, indep: 0 }, prerrequisitos: ['VINC_SOC'] },
      { id: 'CD_APLICADA', nombre: 'Ciencia de Datos Aplicada', semestre: 9, nivel: 'Formativo', creditos: 7, horas: { teoria: 2, lab: 3, indep: 16 }, prerrequisitos: ['REDES_NEU'] },
      { id: 'OPT_2', nombre: 'Optativa II', semestre: 9, nivel: 'Formativo', creditos: 6, horas: { teoria: 2, lab: 3, indep: 0 }, prerrequisitos: [], es_optativa_disciplinar: true },
      { id: 'OPT_3', nombre: 'Optativa III', semestre: 9, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: [], es_optativa_disciplinar: true },

      { id: 'OPT_COMP_1', nombre: 'Optativa Complementaria I', semestre: null, nivel: 'Formativo', creditos: 4, prerrequisitos: [] },
      { id: 'OPT_COMP_2', nombre: 'Optativa Complementaria II', semestre: null, nivel: 'Formativo', creditos: 4, prerrequisitos: [] },
      { id: 'OPT_COMP_3', nombre: 'Optativa Complementaria III', semestre: null, nivel: 'Formativo', creditos: 4, prerrequisitos: [] },
      { id: 'OPT_COMP_4', nombre: 'Optativa Complementaria IV', semestre: null, nivel: 'Formativo', creditos: 4, prerrequisitos: [] }
    ],
    optativas_disciplinares: [
      { id: 'OPT_MIN_TEXT', nombre: 'Minería de Textos', creditos: 6, prerrequisitos: ['PLN'] },
      { id: 'OPT_PROC_AUDIO', nombre: 'Procesamiento de Señales de Audio', creditos: 6, prerrequisitos: ['PROC_MULTI'] },
      { id: 'OPT_VIS_COMP', nombre: 'Visión por Computadora', creditos: 6, prerrequisitos: ['PROC_MULTI', 'APREND_AUTO'] },
      { id: 'OPT_TOP_NEG', nombre: 'Tópicos de Negocios', creditos: 6, prerrequisitos: ['MINERIA_DATOS'] },
      { id: 'OPT_APREND_PROF', nombre: 'Aprendizaje Profundo', creditos: 6, prerrequisitos: ['REDES_NEU'] },
      { id: 'OPT_BIG_DATA', nombre: 'Big Data', creditos: 6, prerrequisitos: ['COMP_NUBE'] },
      { id: 'OPT_REC_INFO', nombre: 'Recuperación de Información', creditos: 6, prerrequisitos: ['APREND_AUTO'] },
      { id: 'OPT_SIS_REC', nombre: 'Sistemas de Recomendación', creditos: 6, prerrequisitos: ['OPT_REC_INFO'] },
      { id: 'OPT_TOP_CD_1', nombre: 'Tópicos Selectos para la Ciencia de Datos I', creditos: 6, prerrequisitos: ['EST_CD'] },
      { id: 'OPT_TOP_CD_2', nombre: 'Tópicos Selectos para la Ciencia de Datos II', creditos: 6, prerrequisitos: ['BD_AVA'] },
      { id: 'OPT_TOP_CD_3', nombre: 'Tópicos Selectos para la Ciencia de Datos III', creditos: 6, prerrequisitos: ['ING_SOFT_1'] },
      { id: 'OPT_MOD_EST', nombre: 'Modelos Estocásticos', creditos: 6, prerrequisitos: ['EST_AVA_CD'] },
      { id: 'OPT_IA', nombre: 'Inteligencia Artificial', creditos: 6, prerrequisitos: ['APREND_AUTO'] },
      { id: 'OPT_ENT_EXP', nombre: 'Entornos Experimentales', creditos: 6, prerrequisitos: ['VIS_INFO'] }
    ]
  },
  {
    id: 'icc_2024',
    carrera: 'Ingeniería en Ciencias de la Computación',
    facultad: 'Facultad de Ciencias de la Computación',
    creditos_basico: 126,
    creditos_formativo_min: 161,
    creditos_formativo_max: 184,
    materias: [
      { id: 'PROG_BAS', nombre: 'Programación Básica', semestre: 1, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: [] },
      { id: 'ING_SOC', nombre: 'Ingeniería Social', semestre: 1, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: [] },
      { id: 'FUND_MAT', nombre: 'Fundamentos de Matemáticas', semestre: 1, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: [] },
      { id: 'ALG_SUP', nombre: 'Álgebra Superior Aplicada', semestre: 1, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: [] },
      { id: 'INGLES_1', nombre: 'Inglés I', semestre: 1, nivel: 'Básico', creditos: 4, horas: { teoria: 2, lab: 2, indep: 0 }, prerrequisitos: [] },

      { id: 'PROG_AVA', nombre: 'Programación Avanzada', semestre: 2, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['PROG_BAS'] },
      { id: 'FISICA', nombre: 'Física', semestre: 2, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: [] },
      { id: 'CALC_DIF', nombre: 'Cálculo Diferencial con Aplicaciones', semestre: 2, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['FUND_MAT'] },
      { id: 'ALG_LIN', nombre: 'Álgebra Lineal con Aplicaciones', semestre: 2, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['ALG_SUP'] },
      { id: 'INTRO_FGU', nombre: 'Introducción a la Formación General Universitaria', semestre: 2, nivel: 'Básico', creditos: 4, horas: { teoria: 1, lab: 2, indep: 16 }, prerrequisitos: [] },
      { id: 'INGLES_2', nombre: 'Inglés II', semestre: 2, nivel: 'Básico', creditos: 4, horas: { teoria: 2, lab: 2, indep: 0 }, prerrequisitos: ['INGLES_1'] },

      { id: 'EST_DATOS', nombre: 'Estructuras de Datos y sus Aplicaciones', semestre: 3, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['PROG_AVA'] },
      { id: 'CALC_INT', nombre: 'Cálculo Integral con Aplicaciones', semestre: 3, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['CALC_DIF'] },
      { id: 'MAT_DISC', nombre: 'Matemáticas Discretas y sus Aplicaciones', semestre: 3, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['ALG_LIN'] },
      { id: 'CIRC_ELEC', nombre: 'Circuitos Eléctricos', semestre: 3, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['FISICA'] },
      { id: 'LENG_BAJO', nombre: 'Lenguaje de Bajo Nivel', semestre: 3, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['PROG_AVA'] },
      { id: 'INGLES_3', nombre: 'Inglés III', semestre: 3, nivel: 'Básico', creditos: 4, horas: { teoria: 2, lab: 2, indep: 0 }, prerrequisitos: ['INGLES_2'] },

      { id: 'LOG_MAT', nombre: 'Lógica Matemática Aplicada', semestre: 4, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['EST_DATOS'] },
      { id: 'EC_DIF', nombre: 'Ecuaciones Diferenciales', semestre: 4, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['CALC_INT'] },
      { id: 'CIRC_ELECTRON', nombre: 'Circuitos Electrónicos', semestre: 4, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['CIRC_ELEC'] },
      { id: 'GRAFICACION', nombre: 'Graficación', semestre: 4, nivel: 'Básico', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['ALG_LIN', 'LENG_BAJO'] },
      { id: 'FGD', nombre: 'Formación General Disciplinaria', semestre: 4, nivel: 'Básico', creditos: 4, horas: { teoria: 1, lab: 2, indep: 16 }, prerrequisitos: ['INTRO_FGU'] },
      { id: 'INGLES_4', nombre: 'Inglés IV', semestre: 4, nivel: 'Básico', creditos: 4, horas: { teoria: 2, lab: 2, indep: 0 }, prerrequisitos: ['INGLES_3'] },

      { id: 'ANALISIS_ALG', nombre: 'Análisis y Diseño de Algoritmos', semestre: 5, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['LOG_MAT'] },
      { id: 'PROB_EST', nombre: 'Probabilidad y Estadística', semestre: 5, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['CALC_INT', 'ING_SOC'] },
      { id: 'SIS_OP_1', nombre: 'Sistemas Operativos I', semestre: 5, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['EST_DATOS', 'LOG_MAT'] },
      { id: 'DIS_DIG', nombre: 'Diseño Digital', semestre: 5, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['MAT_DISC', 'CIRC_ELECTRON'] },
      { id: 'FGP', nombre: 'Formación General Profesional', semestre: 5, nivel: 'Formativo', creditos: 4, horas: { teoria: 1, lab: 2, indep: 16 }, prerrequisitos: ['FGD'] },

      { id: 'ING_SOFT_1', nombre: 'Ingeniería de Software I', semestre: 6, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['ANALISIS_ALG'] },
      { id: 'BD', nombre: 'Bases de Datos', semestre: 6, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['PROB_EST'] },
      { id: 'PROG_CONC', nombre: 'Programación Concurrente y Paralela', semestre: 6, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['ANALISIS_ALG'] },
      { id: 'SIS_OP_2', nombre: 'Sistemas Operativos II', semestre: 6, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['SIS_OP_1'] },
      { id: 'ARQ_COMP', nombre: 'Arquitectura de Computadoras', semestre: 6, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['DIS_DIG', 'LENG_BAJO'] },
      { id: 'OPT_1', nombre: 'Optativa I', semestre: 6, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: [], es_optativa_disciplinar: true },

      { id: 'MINERIA_DATOS', nombre: 'Minería de Datos', semestre: 7, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['BD'] },
      { id: 'CONTROL', nombre: 'Control', semestre: 7, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['PROG_CONC'] },
      { id: 'MOD_REDES', nombre: 'Modelos de Redes', semestre: 7, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['PROB_EST'] },
      { id: 'VINC_SOC', nombre: 'Vinculación e Integración Social', semestre: 7, nivel: 'Formativo', creditos: 4, horas: { teoria: 0, lab: 0, indep: 0 }, prerrequisitos: [], requisito_creditos_porcentaje: 70 },
      { id: 'GEST_PROY', nombre: 'Gestión de Proyectos Innovadores', semestre: 7, nivel: 'Formativo', creditos: 5, horas: { teoria: 1, lab: 2, indep: 32 }, prerrequisitos: ['ING_SOFT_1'] },

      { id: 'IA_1', nombre: 'Inteligencia Artificial I', semestre: 8, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['MINERIA_DATOS'] },
      { id: 'PROG_DIST', nombre: 'Programación Distribuida', semestre: 8, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['MINERIA_DATOS'] },
      { id: 'DES_WEB', nombre: 'Desarrollo de Sistemas Web', semestre: 8, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['CONTROL'] },
      { id: 'REDES_COMP', nombre: 'Redes de Computadoras', semestre: 8, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['MOD_REDES'] },
      { id: 'SIS_EMP', nombre: 'Sistemas Empotrados', semestre: 8, nivel: 'Formativo', creditos: 6, horas: { teoria: 3, lab: 2, indep: 0 }, prerrequisitos: ['GEST_PROY'] }
    ]
  }
];
