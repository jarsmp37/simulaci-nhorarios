/**
 * app.js
 * Lógica principal del Simulador de Horarios Universitarios
 */

(() => {
  // Paleta de colores vibrantes y legibles para las materias en el horario
  const COURSE_COLORS = [
    { bg: '#005b8f', text: '#ffffff', border: '#003b5c' }, // Azul marino
    { bg: '#0d7a43', text: '#ffffff', border: '#064e2b' }, // Verde esmeralda
    { bg: '#7c3aed', text: '#ffffff', border: '#5b21b6' }, // Violeta
    { bg: '#c2410c', text: '#ffffff', border: '#9a3412' }, // Naranja terracota
    { bg: '#0369a1', text: '#ffffff', border: '#0c4a6e' }, // Azul cielo profundo
    { bg: '#be185d', text: '#ffffff', border: '#831843' }, // Magenta
    { bg: '#b45309', text: '#ffffff', border: '#78350f' }, // Ámbar oscuro
    { bg: '#0f766e', text: '#ffffff', border: '#115e59' }, // Teal
    { bg: '#4338ca', text: '#ffffff', border: '#312e81' }, // Índigo
    { bg: '#991b1b', text: '#ffffff', border: '#7f1d1d' }  // Carmesí
  ];

  const DAYS_ORDER = ['L', 'A', 'M', 'J', 'V', 'S'];
  const DAY_HEADERS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const DAY_SHORT_HEADERS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const HOUR_HEIGHT_PX = 54;

  // Estado global de la aplicación
  const state = {
    careerMode: 'preset', // 'preset' | 'custom'
    selectedPresetId: CAREERS_CATALOG[0]?.id || 'custom',
    mapaFile: null,
    paFile: null,
    geminiKey: localStorage.getItem('sim_horario_gemini_key') || '',
    careerName: '',
    paData: null,         // { career, groups, subjects }
    mapaSemesters: {},    // { "1": ["Materia..."], "2": [...] }
    selectedSemester: null,
    recurseSubjects: new Set(), // nombres de materias de semestres anteriores
    selectedGroups: new Map(),  // subjectKey -> { group, color, isRecurse }
    closedGroupIds: new Set(),  // group.id marcados como cerrados (sin cupo)
    pinnedGroupBySubj: new Map(), // subjectKey -> group.id fijado por preferencia
    lastAutoMode: null,         // 'morning' | 'afternoon' | null
    openAccordions: new Set(),
    filterMode: 'semester',     // 'semester' | 'all'
    searchQuery: ''
  };

  // Referencias DOM
  const els = {
    navSteps: [
      document.getElementById('nav-step-1'),
      document.getElementById('nav-step-2'),
      document.getElementById('nav-step-3')
    ],
    sections: [
      document.getElementById('step-1'),
      document.getElementById('step-2'),
      document.getElementById('step-3')
    ],
    careerCard: document.getElementById('career-card'),
    careerSelect: document.getElementById('career-select'),
    careerPresetStatus: document.getElementById('career-preset-status'),
    customMapaWrap: document.getElementById('custom-mapa-wrap'),
    apiOptionalBox: document.getElementById('api-optional-box'),
    dropMapa: document.getElementById('drop-mapa'),
    dropPa: document.getElementById('drop-pa'),
    inputMapa: document.getElementById('input-mapa'),
    inputPa: document.getElementById('input-pa'),
    btnSelectMapa: document.getElementById('btn-select-mapa'),
    btnSelectPa: document.getElementById('btn-select-pa'),
    statusMapa: document.getElementById('status-mapa'),
    statusPa: document.getElementById('status-pa'),
    geminiInput: document.getElementById('gemini-api-key'),
    btnSaveKey: document.getElementById('btn-save-key'),
    apiKeyStatus: document.getElementById('api-key-status'),
    btnAnalyze: document.getElementById('btn-analyze'),
    progressWrap: document.getElementById('parse-progress-wrap'),
    progressBar: document.getElementById('parse-progress-bar'),
    progressText: document.getElementById('parse-progress-text'),

    // Paso 2
    careerBadge: document.getElementById('career-detected-badge'),
    semesterSelector: document.getElementById('semester-selector'),
    semesterPreviewBox: document.getElementById('semester-preview-box'),
    previewSemTitle: document.getElementById('preview-sem-title'),
    previewSemSub: document.getElementById('preview-sem-sub'),
    semesterSubjectsPreview: document.getElementById('semester-subjects-preview'),
    recursePreviewWrap: document.getElementById('recurse-preview-wrap'),
    recurseSubjectsPreview: document.getElementById('recurse-subjects-preview'),
    btnOpenRecurse: document.getElementById('btn-open-recurse'),
    recurseBadge: document.getElementById('recurse-badge'),
    btnBackStep1: document.getElementById('btn-back-step1'),
    btnGoStep3: document.getElementById('btn-go-step3'),
    btnEditMapa: document.getElementById('btn-edit-mapa'),

    // Paso 3
    btnBackStep2: document.getElementById('btn-back-step2'),
    simCareerTitle: document.getElementById('sim-career-title'),
    simSemesterLabel: document.getElementById('sim-semester-label'),
    btnOpenRecurse2: document.getElementById('btn-open-recurse-2'),
    recurseBadge2: document.getElementById('recurse-badge-2'),
    btnClearSchedule: document.getElementById('btn-clear-schedule'),
    btnDownloadImg: document.getElementById('btn-download-img'),
    availableCount: document.getElementById('available-count'),
    subjectSearch: document.getElementById('subject-search'),
    filterTabs: document.querySelectorAll('.filter-tab'),
    btnAutoMorning: document.getElementById('btn-auto-morning'),
    btnAutoAfternoon: document.getElementById('btn-auto-afternoon'),
    pinnedGroupsBar: document.getElementById('pinned-groups-bar'),
    pinnedGroupsCount: document.getElementById('pinned-groups-count'),
    btnUnpinAll: document.getElementById('btn-unpin-all'),
    closedGroupsBar: document.getElementById('closed-groups-bar'),
    closedGroupsCount: document.getElementById('closed-groups-count'),
    btnReopenAll: document.getElementById('btn-reopen-all'),
    autoScheduleMsg: document.getElementById('auto-schedule-msg'),
    subjectsList: document.getElementById('subjects-list'),
    exportTitle: document.getElementById('export-title'),
    exportSubtitle: document.getElementById('export-subtitle'),
    btnToggleWideGrid: document.getElementById('btn-toggle-wide-grid'),
    scheduleGrid: document.getElementById('schedule-grid'),
    selectedCount: document.getElementById('selected-count'),
    selectedSummaryList: document.getElementById('selected-summary-list'),
    scheduleExportArea: document.getElementById('schedule-export-area'),

    // Modales
    modalRecurse: document.getElementById('modal-recurse'),
    recurseModalBody: document.getElementById('recurse-modal-body'),
    btnCloseRecurse: document.getElementById('btn-close-recurse'),
    btnConfirmRecurse: document.getElementById('btn-confirm-recurse'),
    modalEditMapa: document.getElementById('modal-edit-mapa'),
    editMapaBody: document.getElementById('edit-mapa-body'),
    btnCloseEditMapa: document.getElementById('btn-close-edit-mapa'),
    btnSaveEditMapa: document.getElementById('btn-save-edit-mapa')
  };

  // ==================== NAVEGACIÓN ====================
  function goToStep(stepNum) {
    els.sections.forEach((sec, idx) => {
      sec.classList.toggle('active', idx + 1 === stepNum);
    });
    els.navSteps.forEach((btn, idx) => {
      btn.classList.toggle('active', idx + 1 === stepNum);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  els.navSteps.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!btn.disabled) {
        goToStep(Number(btn.dataset.step));
      }
    });
  });

  // ==================== PASO 1: CARRERA Y CARGA DE ARCHIVOS ====================
  function updateAnalyzeButtonState() {
    const hasCareerSource = state.careerMode === 'preset' || Boolean(state.mapaFile);
    els.btnAnalyze.disabled = !(hasCareerSource && state.paFile);
  }

  function initCareerSelect() {
    els.careerSelect.innerHTML = '';
    for (const c of CAREERS_CATALOG) {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.carrera;
      els.careerSelect.appendChild(opt);
    }
    const customOpt = document.createElement('option');
    customOpt.value = 'custom';
    customOpt.textContent = '📄 Otra carrera: Subir Mapa Gráfico (PDF/Imagen)';
    els.careerSelect.appendChild(customOpt);

    els.careerSelect.addEventListener('change', () => {
      const val = els.careerSelect.value;
      if (val === 'custom') {
        state.careerMode = 'custom';
        els.careerPresetStatus.classList.add('hidden');
        els.customMapaWrap.classList.remove('hidden');
        els.apiOptionalBox.classList.remove('hidden');
        els.careerCard.classList.toggle('has-file', Boolean(state.mapaFile));
      } else {
        state.careerMode = 'preset';
        state.selectedPresetId = val;
        const careerObj = CAREERS_CATALOG.find((c) => c.id === val);
        const semCount = new Set(
          (careerObj?.materias || []).map((m) => m.semestre).filter((s) => s !== null)
        ).size;
        els.careerPresetStatus.textContent = `✓ Plan cargado: ${semCount} semestres · ${careerObj?.materias?.length || 0} materias`;
        els.careerPresetStatus.classList.remove('hidden');
        els.customMapaWrap.classList.add('hidden');
        els.apiOptionalBox.classList.add('hidden');
        els.careerCard.classList.add('has-file');
      }
      updateAnalyzeButtonState();
    });

    // Disparar estado inicial
    els.careerSelect.dispatchEvent(new Event('change'));
  }

  initCareerSelect();

  function setupDropzone(dropEl, inputEl, statusEl, type) {
    const handleFile = (file) => {
      if (!file) return;
      if (type === 'mapa') {
        state.mapaFile = file;
        els.careerCard.classList.add('has-file');
      } else {
        state.paFile = file;
        dropEl.classList.add('has-file');
      }
      statusEl.textContent = `✓ ${file.name}`;
      updateAnalyzeButtonState();
    };

    dropEl.addEventListener('click', (e) => {
      if (e.target.tagName !== 'BUTTON') inputEl.click();
    });

    dropEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropEl.classList.add('dragover');
    });

    dropEl.addEventListener('dragleave', () => {
      dropEl.classList.remove('dragover');
    });

    dropEl.addEventListener('drop', (e) => {
      e.preventDefault();
      dropEl.classList.remove('dragover');
      if (e.dataTransfer.files.length) {
        handleFile(e.dataTransfer.files[0]);
      }
    });

    inputEl.addEventListener('change', () => {
      if (inputEl.files.length) handleFile(inputEl.files[0]);
    });
  }

  els.btnSelectMapa.addEventListener('click', (e) => {
    e.stopPropagation();
    els.inputMapa.click();
  });
  els.btnSelectPa.addEventListener('click', (e) => {
    e.stopPropagation();
    els.inputPa.click();
  });

  setupDropzone(els.dropMapa, els.inputMapa, els.statusMapa, 'mapa');
  setupDropzone(els.dropPa, els.inputPa, els.statusPa, 'pa');

  // API Key opcional
  if (state.geminiKey) {
    els.geminiInput.value = state.geminiKey;
    els.apiKeyStatus.textContent = '✓ Clave guardada en tu navegador.';
  }
  els.btnSaveKey.addEventListener('click', () => {
    state.geminiKey = els.geminiInput.value.trim();
    if (state.geminiKey) {
      localStorage.setItem('sim_horario_gemini_key', state.geminiKey);
      els.apiKeyStatus.textContent = '✓ Clave guardada en tu navegador.';
    } else {
      localStorage.removeItem('sim_horario_gemini_key');
      els.apiKeyStatus.textContent = 'Clave eliminada. Se usará el modo automático sin API.';
    }
  });

  function updateProgress(pct, text) {
    els.progressWrap.classList.remove('hidden');
    els.progressBar.style.width = `${pct}%`;
    els.progressText.textContent = text;
  }

  function buildSemestersFromCareerJson(careerObj, paSubjects) {
    const semesters = {};
    for (const mat of careerObj.materias || []) {
      if (mat.semestre === null || mat.semestre === undefined) continue;
      const semKey = String(mat.semestre);
      if (!semesters[semKey]) semesters[semKey] = [];
      semesters[semKey].push(mat.nombre);

      // Si el semestre tiene optativa disciplinar, agregar también optativas del catálogo que estén ofertadas en el PDF
      if (mat.es_optativa_disciplinar && Array.isArray(careerObj.optativas_disciplinares)) {
        for (const opt of careerObj.optativas_disciplinares) {
          const match = SubjectMatcher.findBestPAOverlap(opt.nombre, paSubjects, 0.7);
          if (match && !semesters[semKey].includes(opt.nombre)) {
            semesters[semKey].push(opt.nombre);
          }
        }
      }
    }
    return semesters;
  }

  els.btnAnalyze.addEventListener('click', async () => {
    if (!state.paFile) return;
    if (state.careerMode === 'custom' && !state.mapaFile) return;

    els.btnAnalyze.disabled = true;
    updateProgress(10, 'Leyendo horarios del PDF...');

    try {
      // 1. Leer Programación Académica (horarios)
      const paData = await PDFParser.parseProgramacionAcademica(state.paFile, updateProgress);
      state.paData = paData;

      if (paData.groups.length === 0) {
        throw new Error(
          'No se detectaron grupos en el PDF de Programación Académica. Verifica que sea el archivo de horarios correcto.'
        );
      }

      // 2. Cargar plan de estudios (precargado desde JSON o leído desde Mapa Gráfico)
      if (state.careerMode === 'preset') {
        const careerObj = CAREERS_CATALOG.find((c) => c.id === state.selectedPresetId);
        state.mapaSemesters = buildSemestersFromCareerJson(careerObj, paData.subjects);
        state.careerName = careerObj.carrera;
      } else {
        const mapaResult = await PDFParser.parseMapaGrafico(
          state.mapaFile,
          paData.subjects,
          state.geminiKey,
          updateProgress
        );
        state.mapaSemesters = mapaResult.semesters || {};
        state.careerName = mapaResult.career || paData.career || 'Mi Carrera';
      }

      state.selectedSemester = null;
      state.recurseSubjects.clear();
      state.selectedGroups.clear();
      state.closedGroupIds.clear();
      state.pinnedGroupBySubj.clear();
      state.lastAutoMode = null;

      updateProgress(100, '¡Listo! Horarios cargados correctamente.');
      els.navSteps[1].disabled = false;

      renderStep2();
      setTimeout(() => {
        els.progressWrap.classList.add('hidden');
        els.btnAnalyze.disabled = false;
        goToStep(2);
      }, 300);
    } catch (err) {
      console.error(err);
      alert(`Ocurrió un problema al analizar los archivos:\n${err.message}`);
      els.progressWrap.classList.add('hidden');
      els.btnAnalyze.disabled = false;
    }
  });

  // ==================== PASO 2: SEMESTRE Y RECURSAMIENTO ====================
  function renderStep2() {
    els.careerBadge.textContent = state.careerName;
    els.semesterSelector.innerHTML = '';

    const semKeys = Object.keys(state.mapaSemesters)
      .filter((k) => /^\d+$/.test(k))
      .sort((a, b) => Number(a) - Number(b));

    for (const sem of semKeys) {
      const count = (state.mapaSemesters[sem] || []).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `semester-btn ${state.selectedSemester === sem ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="sem-num">${sem}° Semestre</span>
        <span class="sem-count">${count} materias</span>
      `;
      btn.addEventListener('click', () => selectSemester(sem));
      els.semesterSelector.appendChild(btn);
    }

    if (state.selectedSemester) {
      renderSemesterPreview();
    } else {
      els.semesterPreviewBox.classList.add('hidden');
    }
  }

  function selectSemester(sem) {
    state.selectedSemester = sem;
    // Limpiar recurses de semestres iguales o posteriores al nuevo semestre
    for (const subj of Array.from(state.recurseSubjects)) {
      const originSem = findSubjectSemester(subj);
      if (!originSem || Number(originSem) >= Number(sem)) {
        state.recurseSubjects.delete(subj);
      }
    }
    renderStep2();
  }

  function findSubjectSemester(subjectName) {
    for (const [sem, list] of Object.entries(state.mapaSemesters)) {
      if (list.includes(subjectName)) return sem;
    }
    return null;
  }

  function getActivePresetCareer() {
    if (state.careerMode !== 'preset') return null;
    return CAREERS_CATALOG.find((c) => c.id === state.selectedPresetId) || null;
  }

  /**
   * Evalúa prerrequisitos asumiendo avance normal hasta (selectedSemester - 1),
   * descontando las materias marcadas en Recurse.
   * También calcula qué materias de semestres posteriores se pueden adelantar.
   */
  function getPrerequisiteContext() {
    const career = getActivePresetCareer();
    if (!career || !state.selectedSemester) {
      return {
        checkSubject: () => ({ blocked: false, missingNames: [] }),
        advanceableSubjects: []
      };
    }

    const currentSem = Number(state.selectedSemester);
    const byId = new Map();
    const byNormName = new Map();
    const allPlanItems = [
      ...(career.materias || []),
      ...(career.optativas_disciplinares || []).map((o) => ({ ...o, semestre: o.semestre || currentSem + 2 }))
    ];
    for (const m of allPlanItems) {
      byId.set(m.id, m);
      byNormName.set(SubjectMatcher.normalize(m.nombre), m);
    }

    const findCatalogSubject = (name) => {
      const norm = SubjectMatcher.normalize(name);
      if (byNormName.has(norm)) return byNormName.get(norm);
      let best = null;
      let bestScore = 0;
      for (const m of allPlanItems) {
        const sc = SubjectMatcher.similarity(name, m.nombre);
        if (sc > bestScore) {
          bestScore = sc;
          best = m;
        }
      }
      return bestScore >= 0.72 ? best : null;
    };

    // Materias aprobadas = semestres anteriores menos las marcadas en Recurse
    const recurseNormSet = new Set(Array.from(state.recurseSubjects).map((n) => SubjectMatcher.normalize(n)));
    const approvedIds = new Set();
    for (const m of career.materias || []) {
      if (m.semestre !== null && m.semestre < currentSem) {
        if (!recurseNormSet.has(SubjectMatcher.normalize(m.nombre))) {
          approvedIds.add(m.id);
        }
      }
    }

    const checkSubject = (name) => {
      const mat = findCatalogSubject(name);
      if (!mat) {
        return { blocked: false, missingNames: [], semestre: null };
      }
      if (!Array.isArray(mat.prerrequisitos) || mat.prerrequisitos.length === 0) {
        return { blocked: false, missingNames: [], semestre: mat.semestre ?? null };
      }
      const missingNames = [];
      for (const reqId of mat.prerrequisitos) {
        if (!approvedIds.has(reqId)) {
          const reqObj = byId.get(reqId);
          missingNames.push(reqObj ? reqObj.nombre : reqId);
        }
      }
      return { blocked: missingNames.length > 0, missingNames, semestre: mat.semestre ?? null };
    };

    // Materias de semestres posteriores cuyos prerrequisitos ya están cumplidos
    const advanceableSubjects = [];
    for (const m of career.materias || []) {
      if (m.semestre !== null && m.semestre > currentSem) {
        const { blocked } = checkSubject(m.nombre);
        if (!blocked) {
          advanceableSubjects.push({ nombre: m.nombre, semestre: m.semestre });
        }
      }
    }

    return { checkSubject, advanceableSubjects };
  }

  function renderSemesterPreview() {
    els.semesterPreviewBox.classList.remove('hidden');
    els.previewSemTitle.textContent = `Materias de ${state.selectedSemester}° Semestre`;
    const list = state.mapaSemesters[state.selectedSemester] || [];
    const { checkSubject } = getPrerequisiteContext();

    els.semesterSubjectsPreview.innerHTML = '';
    if (list.length === 0) {
      els.semesterSubjectsPreview.innerHTML =
        '<p class="muted">No se detectaron materias en este semestre. Usa "Revisar / editar materias del mapa" si deseas agregarlas.</p>';
    } else {
      for (const name of list) {
        const match = SubjectMatcher.findBestPAOverlap(name, state.paData.subjects, 0.65);
        const prereq = checkSubject(name);
        const chip = document.createElement('span');
        if (prereq.blocked) {
          chip.className = 'subject-chip blocked';
          chip.title = `Bloqueada porque falta aprobar: ${prereq.missingNames.join(', ')}`;
          chip.textContent = `🔒 ${name} (requiere ${prereq.missingNames.join(', ')})`;
        } else {
          chip.className = `subject-chip ${match ? '' : 'no-groups'}`;
          chip.title = match
            ? `${match.match.groups.length} grupo(s) disponibles en horarios`
            : 'Sin grupos ofertados en este periodo';
          chip.textContent = match ? `${name} (${match.match.groups.length})` : `${name} (sin grupos)`;
        }
        els.semesterSubjectsPreview.appendChild(chip);
      }
    }

    // Actualizar badge y preview de recurses
    const recCount = state.recurseSubjects.size;
    els.recurseBadge.textContent = recCount;
    els.recurseBadge.classList.toggle('hidden', recCount === 0);
    els.recurseBadge2.textContent = recCount;
    els.recurseBadge2.classList.toggle('hidden', recCount === 0);

    // Deshabilitar botón de recursar si está en 1er semestre
    const isFirstSem = Number(state.selectedSemester) <= 1;
    els.btnOpenRecurse.disabled = isFirstSem;
    els.btnOpenRecurse.title = isFirstSem ? 'No hay semestres anteriores para recursar' : '';

    if (recCount > 0) {
      els.recursePreviewWrap.classList.remove('hidden');
      els.recurseSubjectsPreview.innerHTML = '';
      for (const recName of state.recurseSubjects) {
        const chip = document.createElement('span');
        chip.className = 'subject-chip recurse';
        chip.textContent = `🔄 ${recName}`;
        els.recurseSubjectsPreview.appendChild(chip);
      }
    } else {
      els.recursePreviewWrap.classList.add('hidden');
    }
  }

  els.btnBackStep1.addEventListener('click', () => goToStep(1));
  els.btnGoStep3.addEventListener('click', () => {
    if (!state.selectedSemester) return;
    els.navSteps[2].disabled = false;
    renderStep3();
    goToStep(3);
  });

  // ==================== MODAL: RECURSAR MATERIAS ====================
  function openRecurseModal() {
    if (!state.selectedSemester || Number(state.selectedSemester) <= 1) return;
    els.recurseModalBody.innerHTML = '';

    const currentSemNum = Number(state.selectedSemester);
    const titleEl = document.getElementById('modal-recurse-title');
    if (titleEl) {
      titleEl.textContent = `🔄 Materias a recursar (para ${currentSemNum}° Semestre)`;
    }
    let hasAny = false;

    for (let s = 1; s < currentSemNum; s++) {
      const subjects = state.mapaSemesters[String(s)] || [];
      if (subjects.length === 0) continue;
      hasAny = true;

      const groupDiv = document.createElement('div');
      groupDiv.className = 'recurse-sem-group';
      groupDiv.innerHTML = `<h4>${s}° Semestre</h4>`;

      const listDiv = document.createElement('div');
      listDiv.className = 'recurse-checkbox-list';

      for (const subj of subjects) {
        const match = SubjectMatcher.findBestPAOverlap(subj, state.paData.subjects, 0.65);
        const displayLabel = match ? `${match.match.name} (${match.match.groups.length})` : subj;
        const label = document.createElement('label');
        label.className = 'recurse-option';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = state.recurseSubjects.has(subj);
        cb.addEventListener('change', () => {
          if (cb.checked) state.recurseSubjects.add(subj);
          else state.recurseSubjects.delete(subj);
        });
        label.appendChild(cb);
        label.appendChild(document.createTextNode(displayLabel));
        listDiv.appendChild(label);
      }

      groupDiv.appendChild(listDiv);
      els.recurseModalBody.appendChild(groupDiv);
    }

    if (!hasAny) {
      els.recurseModalBody.innerHTML = '<p class="muted">No hay materias registradas en semestres anteriores.</p>';
    }

    els.modalRecurse.classList.remove('hidden');
  }

  function closeRecurseModal() {
    els.modalRecurse.classList.add('hidden');
    renderSemesterPreview();
    if (els.sections[2].classList.contains('active')) {
      // Si alguna materia ya seleccionada quedó bloqueada al marcar un recurse, quitarla del horario
      const { checkSubject } = getPrerequisiteContext();
      for (const [selKey, selObj] of Array.from(state.selectedGroups.entries())) {
        if (!selObj.isRecurse && checkSubject(selObj.group.materia).blocked) {
          state.selectedGroups.delete(selKey);
          state.pinnedGroupBySubj.delete(selKey);
        }
      }
      updatePinnedGroupsBar();
      renderSubjectsPanel();
      renderScheduleGrid();
    }
  }

  els.btnOpenRecurse.addEventListener('click', openRecurseModal);
  els.btnOpenRecurse2.addEventListener('click', openRecurseModal);
  els.btnCloseRecurse.addEventListener('click', closeRecurseModal);
  els.btnConfirmRecurse.addEventListener('click', closeRecurseModal);

  // ==================== MODAL: EDITAR MAPA GRÁFICO ====================
  els.btnEditMapa.addEventListener('click', () => {
    els.editMapaBody.innerHTML = '';
    const semKeys = Object.keys(state.mapaSemesters)
      .filter((k) => /^\d+$/.test(k))
      .sort((a, b) => Number(a) - Number(b));

    for (const sem of semKeys) {
      const row = document.createElement('div');
      row.className = 'edit-sem-row';
      row.innerHTML = `
        <label for="edit-sem-${sem}">${sem}° Semestre (una materia por renglón)</label>
        <textarea id="edit-sem-${sem}" data-sem="${sem}">${(state.mapaSemesters[sem] || []).join('\n')}</textarea>
      `;
      els.editMapaBody.appendChild(row);
    }
    els.modalEditMapa.classList.remove('hidden');
  });

  els.btnCloseEditMapa.addEventListener('click', () => {
    els.modalEditMapa.classList.add('hidden');
  });

  els.btnSaveEditMapa.addEventListener('click', () => {
    const textareas = els.editMapaBody.querySelectorAll('textarea[data-sem]');
    textareas.forEach((ta) => {
      const sem = ta.dataset.sem;
      state.mapaSemesters[sem] = ta.value
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
    });
    els.modalEditMapa.classList.add('hidden');
    renderStep2();
  });

  // ==================== PASO 3: SIMULADOR DE HORARIO ====================
  els.btnBackStep2.addEventListener('click', () => goToStep(2));

  els.filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      els.filterTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      state.filterMode = tab.dataset.filter;
      renderSubjectsPanel();
    });
  });

  els.subjectSearch.addEventListener('input', (e) => {
    state.searchQuery = e.target.value.trim().toLowerCase();
    renderSubjectsPanel();
  });

  els.btnClearSchedule.addEventListener('click', () => {
    if (state.selectedGroups.size === 0) return;
    state.selectedGroups.clear();
    els.autoScheduleMsg.classList.add('hidden');
    renderSubjectsPanel();
    renderScheduleGrid();
  });

  // ==================== GENERADOR AUTOMÁTICO (MAÑANA / TARDE) ====================
  function sessionsOverlap(groupA, groupB) {
    for (const sA of groupA.sessions) {
      for (const sB of groupB.sessions) {
        if (!sA.days.some((d) => sB.days.includes(d))) continue;
        if (sA.startMin < sB.endMin && sB.startMin < sA.endMin) return true;
      }
    }
    return false;
  }

  function scoreGroupForShift(group, mode) {
    // mode: 'morning' | 'afternoon'
    let penalty = 0;
    let totalMin = 0;
    let count = 0;

    for (const s of group.sessions) {
      const daysCount = s.days.length || 1;
      const mid = (s.startMin + s.endMin) / 2;
      totalMin += mid * daysCount;
      count += daysCount;

      if (mode === 'morning') {
        // Penalizar fuertemente clases después de las 14:00 (840 min)
        if (s.endMin > 840) penalty += (s.endMin - 840) * 3 * daysCount;
        if (s.startMin >= 780) penalty += 300 * daysCount;
      } else {
        // Penalizar fuertemente clases antes de las 12:00 (720 min) / 13:00 (780 min)
        if (s.startMin < 720) penalty += (720 - s.startMin) * 3 * daysCount;
        else if (s.startMin < 780) penalty += (780 - s.startMin) * 1.2 * daysCount;
      }
    }

    const avgMid = count ? totalMin / count : 720;
    return mode === 'morning' ? penalty + avgMid * 0.25 : penalty - avgMid * 0.25;
  }

  function scoreFullSchedule(chosenList, mode) {
    // 1. Prioridad máxima: cantidad de materias incluidas
    let score = chosenList.length * 100000;

    // 2. Ajuste al turno (menor penalización = mejor)
    let shiftCost = 0;
    const dayIntervals = { L: [], A: [], M: [], J: [], V: [], S: [] };

    for (const { group } of chosenList) {
      shiftCost += scoreGroupForShift(group, mode);
      for (const s of group.sessions) {
        for (const d of s.days) {
          if (dayIntervals[d]) dayIntervals[d].push([s.startMin, s.endMin]);
        }
      }
    }
    score -= shiftCost;

    // 3. Penalizar huecos (tiempos muertos entre clases del mismo día)
    let gapMinutes = 0;
    for (const d of DAYS_ORDER) {
      const list = dayIntervals[d];
      if (list.length <= 1) continue;
      list.sort((a, b) => a[0] - b[0]);
      for (let i = 1; i < list.length; i++) {
        const gap = list[i][0] - list[i - 1][1];
        if (gap > 0) gapMinutes += gap;
      }
    }
    score -= gapMinutes * 0.8;

    return score;
  }

  function getSemesterAndRecurseSubjects() {
    const items = [];
    const seenPaKeys = new Set();
    const semNames = state.mapaSemesters[state.selectedSemester] || [];
    const recNames = Array.from(state.recurseSubjects);
    const { checkSubject } = getPrerequisiteContext();

    const add = (name, isRecurse) => {
      if (!isRecurse && checkSubject(name).blocked) return;
      const match = SubjectMatcher.findBestPAOverlap(name, state.paData.subjects, 0.65);
      if (match && !seenPaKeys.has(match.match.key)) {
        seenPaKeys.add(match.match.key);
        const pinnedId = state.pinnedGroupBySubj.get(match.match.key);
        let openGroups = match.match.groups.filter((g) => !state.closedGroupIds.has(g.id));
        if (pinnedId) {
          const pinnedOnly = openGroups.filter((g) => g.id === pinnedId);
          if (pinnedOnly.length > 0) openGroups = pinnedOnly;
        }
        items.push({
          key: match.match.key,
          displayName: match.match.name,
          groups: openGroups,
          isPinned: Boolean(pinnedId),
          hadGroups: match.match.groups.length > 0,
          isRecurse
        });
      }
    };

    recNames.forEach((n) => add(n, true));
    semNames.forEach((n) => add(n, false));
    return items.filter((it) => it.groups.length > 0);
  }

  function updatePinnedGroupsBar() {
    const count = state.pinnedGroupBySubj.size;
    els.pinnedGroupsBar.classList.toggle('hidden', count === 0);
    if (count > 0) {
      els.pinnedGroupsCount.textContent = `📌 ${count} profe${count === 1 ? '' : 's'} fijado${count === 1 ? '' : 's'}`;
    }
  }

  function toggleGroupPinned(group, subjKey, isRecurse) {
    const currentPin = state.pinnedGroupBySubj.get(subjKey);
    if (currentPin === group.id) {
      state.pinnedGroupBySubj.delete(subjKey);
    } else {
      // Si estaba cerrado, reabrirlo al fijar
      state.closedGroupIds.delete(group.id);
      updateClosedGroupsBar();
      state.pinnedGroupBySubj.set(subjKey, group.id);

      // Intentar ponerlo de una vez en el horario si no choca con otra materia
      const conflictWith = findScheduleConflict(group, subjKey);
      if (!conflictWith) {
        const existingColor = state.selectedGroups.get(subjKey)?.color || getNextColor();
        state.selectedGroups.set(subjKey, { group, color: existingColor, isRecurse });
      } else if (state.lastAutoMode) {
        // Si chocaba y hay modo automático, recalcular alrededor del pin
        updatePinnedGroupsBar();
        generateBestSchedule(state.lastAutoMode);
        return;
      }
    }
    updatePinnedGroupsBar();
    if (state.lastAutoMode) {
      generateBestSchedule(state.lastAutoMode);
    } else {
      renderSubjectsPanel();
      renderScheduleGrid();
    }
  }

  els.btnUnpinAll.addEventListener('click', () => {
    state.pinnedGroupBySubj.clear();
    updatePinnedGroupsBar();
    if (state.lastAutoMode) {
      generateBestSchedule(state.lastAutoMode);
    } else {
      renderSubjectsPanel();
      renderScheduleGrid();
    }
  });

  function updateClosedGroupsBar() {
    const count = state.closedGroupIds.size;
    els.closedGroupsBar.classList.toggle('hidden', count === 0);
    if (count > 0) {
      els.closedGroupsCount.textContent = `🚫 ${count} grupo${count === 1 ? '' : 's'} cerrado${count === 1 ? '' : 's'}`;
    }
  }

  function toggleGroupClosed(group, subjKey) {
    if (state.closedGroupIds.has(group.id)) {
      state.closedGroupIds.delete(group.id);
    } else {
      state.closedGroupIds.add(group.id);
      if (state.pinnedGroupBySubj.get(subjKey) === group.id) {
        state.pinnedGroupBySubj.delete(subjKey);
        updatePinnedGroupsBar();
      }
      const sel = state.selectedGroups.get(subjKey);
      if (sel && sel.group.id === group.id) {
        state.selectedGroups.delete(subjKey);
      }
    }
    updateClosedGroupsBar();

    // Si estaba usando el generador automático (o si se cerró un grupo activo), rehacer el horario automáticamente
    if (state.closedGroupIds.has(group.id) && state.lastAutoMode) {
      generateBestSchedule(state.lastAutoMode);
    } else {
      renderSubjectsPanel();
      renderScheduleGrid();
    }
  }

  els.btnReopenAll.addEventListener('click', () => {
    state.closedGroupIds.clear();
    updateClosedGroupsBar();
    if (state.lastAutoMode) {
      generateBestSchedule(state.lastAutoMode);
    } else {
      renderSubjectsPanel();
      renderScheduleGrid();
    }
  });

  function generateBestSchedule(mode) {
    state.lastAutoMode = mode;
    const subjects = getSemesterAndRecurseSubjects();
    if (subjects.length === 0) {
      state.selectedGroups.clear();
      renderSubjectsPanel();
      renderScheduleGrid();
      els.autoScheduleMsg.classList.remove('hidden');
      els.autoScheduleMsg.classList.add('warn');
      els.autoScheduleMsg.textContent = '⚠️ No quedan grupos abiertos en tu semestre para generar el horario.';
      return;
    }

    // Ordenar grupos de cada materia del más favorable al turno al menos favorable,
    // y materias con menos grupos primero (MRV heuristic) para podar choques rápido.
    const prepared = subjects
      .map((s) => ({
        ...s,
        sortedGroups: [...s.groups].sort(
          (a, b) => scoreGroupForShift(a, mode) - scoreGroupForShift(b, mode)
        )
      }))
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return a.sortedGroups.length - b.sortedGroups.length;
      });

    let bestSolution = [];
    let bestScore = -Infinity;
    let iterations = 0;
    const MAX_ITER = 60000;

    function backtrack(idx, currentChosen) {
      if (iterations++ > MAX_ITER) return;

      // Evaluar solución parcial si logra más materias o mejor puntaje
      if (currentChosen.length >= bestSolution.length) {
        const sc = scoreFullSchedule(currentChosen, mode);
        if (currentChosen.length > bestSolution.length || sc > bestScore) {
          bestScore = sc;
          bestSolution = [...currentChosen];
        }
      }

      if (idx >= prepared.length) return;
      // Poda: si ni tomando todas las restantes superamos bestSolution.length
      if (currentChosen.length + (prepared.length - idx) < bestSolution.length) return;

      const subj = prepared[idx];
      for (const group of subj.sortedGroups) {
        if (iterations > MAX_ITER) break;
        const hasConflict = currentChosen.some((c) => sessionsOverlap(c.group, group));
        if (!hasConflict) {
          currentChosen.push({
            key: subj.key,
            group,
            isRecurse: subj.isRecurse
          });
          backtrack(idx + 1, currentChosen);
          currentChosen.pop();
        }
      }

      // Opción de omitir esta materia solo si no podemos acomodarla sin choque
      backtrack(idx + 1, currentChosen);
    }

    backtrack(0, []);

    // Aplicar mejor combinación al estado
    state.selectedGroups.clear();
    bestSolution.forEach((item, idx) => {
      state.selectedGroups.set(item.key, {
        group: item.group,
        color: COURSE_COLORS[idx % COURSE_COLORS.length],
        isRecurse: item.isRecurse
      });
    });

    const shiftLabel = mode === 'morning' ? 'mañana' : 'tarde';
    els.autoScheduleMsg.classList.remove('hidden', 'warn');
    if (bestSolution.length === prepared.length) {
      els.autoScheduleMsg.textContent = `✓ Mejor horario de ${shiftLabel} generado (${bestSolution.length}/${prepared.length} materias sin choques).`;
    } else {
      const omitted = prepared
        .filter((p) => !bestSolution.some((b) => b.key === p.key))
        .map((p) => p.displayName);
      els.autoScheduleMsg.classList.add('warn');
      els.autoScheduleMsg.textContent = `⚠️ Se acomodaron ${bestSolution.length}/${prepared.length} materias en la ${shiftLabel}. No cupo sin choque: ${omitted.join(', ')}.`;
    }

    renderSubjectsPanel();
    renderScheduleGrid();
  }

  els.btnAutoMorning.addEventListener('click', () => generateBestSchedule('morning'));
  els.btnAutoAfternoon.addEventListener('click', () => generateBestSchedule('afternoon'));

  function getNextColor() {
    const usedBgs = new Set(Array.from(state.selectedGroups.values()).map((v) => v.color.bg));
    const free = COURSE_COLORS.find((c) => !usedBgs.has(c.bg));
    return free || COURSE_COLORS[state.selectedGroups.size % COURSE_COLORS.length];
  }

  /**
   * Verifica si un grupo candidato choca con alguna materia ya seleccionada.
   */
  function findScheduleConflict(candidateGroup, candidateSubjectKey) {
    for (const [selKey, selObj] of state.selectedGroups.entries()) {
      // Si es otro grupo de la misma materia, no cuenta como choque (lo reemplazaría)
      if (selKey === candidateSubjectKey) continue;

      const existing = selObj.group;
      for (const sA of candidateGroup.sessions) {
        for (const sB of existing.sessions) {
          const shareDay = sA.days.some((d) => sB.days.includes(d));
          if (!shareDay) continue;
          // Traslape de intervalos [startA, endA) y [startB, endB)
          if (sA.startMin < sB.endMin && sB.startMin < sA.endMin) {
            return existing.materia;
          }
        }
      }
    }
    return null;
  }

  /**
   * Construye la lista de materias a mostrar en el panel izquierdo.
   */
  function getDisplayedSubjects() {
    const items = [];
    const seenPaKeys = new Set();
    const { checkSubject, advanceableSubjects } = getPrerequisiteContext();

    if (state.filterMode === 'semester') {
      const semNames = state.mapaSemesters[state.selectedSemester] || [];
      const recNames = Array.from(state.recurseSubjects);

      const addFromMapa = (name, isRecurse, advanceSem = null) => {
        const prereq = isRecurse || advanceSem ? { blocked: false, missingNames: [] } : checkSubject(name);
        const match = SubjectMatcher.findBestPAOverlap(name, state.paData.subjects, 0.65);
        if (match) {
          if (seenPaKeys.has(match.match.key)) return;
          seenPaKeys.add(match.match.key);
          items.push({
            key: match.match.key,
            displayName: match.match.name,
            groups: match.match.groups,
            isRecurse,
            isBlocked: prereq.blocked,
            missingNames: prereq.missingNames,
            advanceSem
          });
        } else if (!advanceSem) {
          items.push({
            key: `nogroup_${SubjectMatcher.normalize(name)}`,
            displayName: name,
            groups: [],
            isRecurse,
            isBlocked: prereq.blocked,
            missingNames: prereq.missingNames,
            advanceSem: null
          });
        }
      };

      recNames.forEach((n) => addFromMapa(n, true));
      semNames.forEach((n) => addFromMapa(n, false));
      // Materias de semestres posteriores que sí cumplen prerrequisitos (para adelantar)
      advanceableSubjects.forEach((adv) => addFromMapa(adv.nombre, false, adv.semestre));
    } else {
      const currentSem = Number(state.selectedSemester);
      const recurseNormSet = new Set(Array.from(state.recurseSubjects).map((n) => SubjectMatcher.normalize(n)));

      for (const paSubj of state.paData.subjects) {
        const prereq = checkSubject(paSubj.name);
        const isRec = recurseNormSet.has(SubjectMatcher.normalize(paSubj.name));
        const isAdv = !isRec && !prereq.blocked && prereq.semestre && prereq.semestre > currentSem;
        items.push({
          key: paSubj.key,
          displayName: paSubj.name,
          groups: paSubj.groups,
          isRecurse: isRec,
          isBlocked: !isRec && prereq.blocked,
          missingNames: prereq.missingNames,
          advanceSem: isAdv ? prereq.semestre : null
        });
      }
    }

    if (state.searchQuery) {
      return items.filter((item) => {
        if (item.displayName.toLowerCase().includes(state.searchQuery)) return true;
        return item.groups.some(
          (g) =>
            g.profesor.toLowerCase().includes(state.searchQuery) ||
            g.nrc.includes(state.searchQuery)
        );
      });
    }

    return items;
  }

  function renderSubjectsPanel() {
    const list = getDisplayedSubjects();
    els.availableCount.textContent = list.length;
    els.subjectsList.innerHTML = '';

    if (list.length === 0) {
      els.subjectsList.innerHTML = '<p class="muted" style="text-align:center;padding:16px;">No hay materias que coincidan con tu búsqueda.</p>';
      return;
    }

    for (const subj of list) {
      const isSelected = state.selectedGroups.has(subj.key);
      const isOpen = !subj.isBlocked && (state.openAccordions.has(subj.key) || state.searchQuery.length > 0);

      const card = document.createElement('div');
      card.className = [
        'subject-accordion',
        isSelected ? 'is-selected' : '',
        subj.isBlocked ? 'is-blocked' : '',
        subj.advanceSem ? 'is-advance' : '',
        isOpen ? 'open' : ''
      ]
        .filter(Boolean)
        .join(' ');

      const header = document.createElement('button');
      header.type = 'button';
      header.className = 'subject-acc-header';
      header.innerHTML = `
        <span class="subject-acc-title">
          ${subj.displayName}
          ${subj.isRecurse ? '<span class="badge-mini badge-recurse">Recurse</span>' : ''}
          ${subj.advanceSem ? `<span class="badge-mini badge-advance">⏩ Adelantar · Sem. ${subj.advanceSem}</span>` : ''}
          ${subj.isBlocked ? '<span class="badge-mini badge-blocked">🔒 No se cubre requisito</span>' : ''}
          ${isSelected ? '<span class="badge-mini badge-selected">✓ En horario</span>' : ''}
        </span>
        <span class="subject-acc-meta">${subj.isBlocked ? 'Bloqueada' : `${subj.groups.length} grupo${subj.groups.length === 1 ? '' : 's'} ▾`}</span>
      `;
      header.addEventListener('click', () => {
        if (subj.isBlocked) return;
        if (state.openAccordions.has(subj.key)) state.openAccordions.delete(subj.key);
        else state.openAccordions.add(subj.key);
        card.classList.toggle('open');
      });

      card.appendChild(header);

      if (subj.isBlocked) {
        const reason = document.createElement('div');
        reason.className = 'blocked-reason';
        reason.textContent = `Requiere aprobar: ${subj.missingNames.join(', ')}`;
        card.appendChild(reason);
        els.subjectsList.appendChild(card);
        continue;
      }

      const groupsBox = document.createElement('div');
      groupsBox.className = 'groups-container';

      if (subj.groups.length === 0) {
        groupsBox.innerHTML =
          '<p class="muted" style="margin:4px 6px;font-size:0.8rem;">No se encontraron grupos ofertados en el PDF de Programación Académica.</p>';
      } else {
        for (const group of subj.groups) {
          const selectedObj = state.selectedGroups.get(subj.key);
          const isThisGroupSelected = selectedObj && selectedObj.group.id === group.id;
          const isClosed = state.closedGroupIds.has(group.id);
          const isPinned = state.pinnedGroupBySubj.get(subj.key) === group.id;
          const conflictWith = isThisGroupSelected || isClosed ? null : findScheduleConflict(group, subj.key);

          const cardEl = document.createElement('div');
          cardEl.setAttribute('role', 'button');
          cardEl.tabIndex = 0;
          cardEl.className = `group-item ${isThisGroupSelected ? 'selected' : ''} ${conflictWith ? 'conflict' : ''} ${isClosed ? 'closed' : ''} ${isPinned ? 'pinned' : ''}`;

          const timesHtml = group.sessions
            .map((s) => `<span class="time-tag">${s.diasRaw} ${s.horaLabel}</span>`)
            .join('');

          cardEl.innerHTML = `
            <div class="group-top">
              <span>Sec. ${group.secc} · NRC ${group.nrc}</span>
              <div class="group-actions-row">
                <button type="button" class="btn-pin-group ${isPinned ? 'is-pinned' : ''}" title="${isPinned ? 'Soltar profesor fijado' : 'Fijar este profesor de preferencia'}">
                  ${isPinned ? '📌 Fijado' : '📌 Fijar'}
                </button>
                <button type="button" class="btn-close-group ${isClosed ? 'is-closed' : ''}" title="${isClosed ? 'Volver a habilitar este grupo' : 'Marcar grupo como cerrado (sin cupo)'}">
                  ${isClosed ? '🔓 Reabrir' : '🚫 Cerrado'}
                </button>
                <span>${isClosed ? 'Sin cupo' : isThisGroupSelected ? '✓ Quitar' : '+ Elegir'}</span>
              </div>
            </div>
            <div class="group-prof">👤 ${group.profesor}</div>
            <div class="group-times">${timesHtml}</div>
            ${conflictWith ? `<div class="conflict-msg">⚠️ Choque de horario con: ${conflictWith}</div>` : ''}
          `;

          cardEl.querySelector('.btn-pin-group').addEventListener('click', (e) => {
            e.stopPropagation();
            toggleGroupPinned(group, subj.key, subj.isRecurse);
          });

          cardEl.querySelector('.btn-close-group').addEventListener('click', (e) => {
            e.stopPropagation();
            toggleGroupClosed(group, subj.key);
          });

          cardEl.addEventListener('click', () => {
            if (isClosed) {
              alert('Este grupo está marcado como cerrado. Toca "Reabrir" si volvió a tener cupo.');
              return;
            }
            if (isThisGroupSelected) {
              state.selectedGroups.delete(subj.key);
            } else {
              if (conflictWith) {
                alert(`No puedes agregar este grupo porque choca con "${conflictWith}". Quita la otra materia primero o elige otro grupo.`);
                return;
              }
              const existingColor = selectedObj ? selectedObj.color : getNextColor();
              state.selectedGroups.set(subj.key, {
                group,
                color: existingColor,
                isRecurse: subj.isRecurse
              });
            }
            renderSubjectsPanel();
            renderScheduleGrid();
          });

          groupsBox.appendChild(cardEl);
        }
      }

      card.appendChild(groupsBox);
      els.subjectsList.appendChild(card);
    }
  }

  function renderScheduleGrid() {
    // Determinar rango de horas dinámico (mínimo 07:00 a 20:00)
    let minHour = 7;
    let maxHour = 20;

    for (const { group } of state.selectedGroups.values()) {
      for (const s of group.sessions) {
        minHour = Math.min(minHour, Math.floor(s.startMin / 60));
        maxHour = Math.max(maxHour, Math.ceil(s.endMin / 60));
      }
    }

    const totalHours = maxHour - minHour;
    const totalHeight = totalHours * HOUR_HEIGHT_PX;

    els.scheduleGrid.innerHTML = '';

    // Fila de encabezados
    const corner = document.createElement('div');
    corner.className = 'grid-header-cell';
    corner.textContent = 'Hora';
    els.scheduleGrid.appendChild(corner);

    DAY_HEADERS.forEach((dayName, idx) => {
      const hCell = document.createElement('div');
      hCell.className = 'grid-header-cell';
      hCell.innerHTML = `<span class="day-full">${dayName}</span><span class="day-short">${DAY_SHORT_HEADERS[idx]}</span>`;
      els.scheduleGrid.appendChild(hCell);
    });

    // Columna de horas
    const timeCol = document.createElement('div');
    timeCol.className = 'time-column';
    timeCol.style.height = `${totalHeight}px`;
    for (let h = minHour; h < maxHour; h++) {
      const slot = document.createElement('div');
      slot.className = 'time-slot-label';
      slot.textContent = `${String(h).padStart(2, '0')}:00`;
      timeCol.appendChild(slot);
    }
    els.scheduleGrid.appendChild(timeCol);

    // Columnas de días (L, A, M, J, V, S)
    const dayColumns = {};
    for (const dCode of DAYS_ORDER) {
      const col = document.createElement('div');
      col.className = 'day-column';
      col.style.height = `${totalHeight}px`;
      dayColumns[dCode] = col;
      els.scheduleGrid.appendChild(col);
    }

    // Pintar bloques seleccionados
    for (const [subjKey, { group, color }] of state.selectedGroups.entries()) {
      for (const session of group.sessions) {
        const topPx = ((session.startMin - minHour * 60) / 60) * HOUR_HEIGHT_PX;
        const heightPx = Math.max(26, ((session.endMin - session.startMin) / 60) * HOUR_HEIGHT_PX - 2);

        for (const dCode of session.days) {
          const col = dayColumns[dCode];
          if (!col) continue;

          const block = document.createElement('div');
          block.className = 'schedule-block';
          block.style.top = `${topPx + 1}px`;
          block.style.height = `${heightPx}px`;
          block.style.backgroundColor = color.bg;
          block.style.color = color.text;
          block.style.borderLeftColor = color.border;
          block.title = `${group.materia}\nProf. ${group.profesor}\nSec. ${group.secc} · NRC ${group.nrc}\n(Clic para quitar)`;

          const isShort = session.endMin - session.startMin <= 65;
          block.innerHTML = `
            <div class="block-title">${group.materia}</div>
            <div class="block-meta">${isShort ? session.horaLabel : `NRC ${group.nrc} · ${session.horaLabel}`}</div>
          `;

          block.addEventListener('click', () => {
            if (confirm(`¿Quitar "${group.materia}" de tu horario?`)) {
              state.selectedGroups.delete(subjKey);
              renderSubjectsPanel();
              renderScheduleGrid();
            }
          });

          col.appendChild(block);
        }
      }
    }

    renderSelectedSummary();
  }

  function renderSelectedSummary() {
    els.selectedCount.textContent = state.selectedGroups.size;
    els.selectedSummaryList.innerHTML = '';

    if (state.selectedGroups.size === 0) {
      els.selectedSummaryList.innerHTML =
        '<p class="empty-summary">Haz clic en cualquier grupo de la lista de la izquierda para agregarlo a tu horario.</p>';
      return;
    }

    for (const [subjKey, { group, color, isRecurse }] of state.selectedGroups.entries()) {
      const timesText = group.sessions.map((s) => `${s.diasRaw} ${s.horaLabel}`).join(' | ');
      const card = document.createElement('div');
      card.className = 'summary-card';
      card.innerHTML = `
        <div class="summary-left">
          <span class="color-dot" style="background:${color.bg}"></span>
          <div>
            <div class="summary-name">${group.materia} ${isRecurse ? '<span class="badge-mini badge-recurse">Recurse</span>' : ''}</div>
            <div class="summary-prof">👤 ${group.profesor}</div>
            <div class="summary-details">
              <span class="summary-nrc-badge">NRC: ${group.nrc}</span>
              <span>Sec. ${group.secc} · ${timesText}</span>
            </div>
          </div>
        </div>
        <div class="summary-actions">
          <button type="button" class="btn-icon btn-remove-summary" title="Quitar materia" aria-label="Quitar">✕</button>
          <button type="button" class="btn-close-group btn-closed-summary" title="Marcar este grupo como cerrado y rehacer horario">🚫 Se cerró</button>
        </div>
      `;

      card.querySelector('.btn-remove-summary').addEventListener('click', () => {
        state.selectedGroups.delete(subjKey);
        renderSubjectsPanel();
        renderScheduleGrid();
      });

      card.querySelector('.btn-closed-summary').addEventListener('click', () => {
        if (!state.lastAutoMode) state.lastAutoMode = 'morning';
        toggleGroupClosed(group, subjKey);
      });

      els.selectedSummaryList.appendChild(card);
    }
  }

  function renderStep3() {
    els.simCareerTitle.textContent = state.careerName;
    els.simSemesterLabel.textContent = `${state.selectedSemester}° Semestre`;
    els.exportTitle.textContent = `Mi Horario — ${state.careerName}`;
    els.exportSubtitle.textContent = `${state.selectedSemester}° Semestre · Lunes a Sábado`;
    renderSubjectsPanel();
    renderScheduleGrid();
  }

  els.btnToggleWideGrid.addEventListener('click', () => {
    const isWide = els.scheduleGrid.classList.toggle('wide-mode');
    els.btnToggleWideGrid.textContent = isWide
      ? '📱 Ver semana completa'
      : '↔️ Ampliar columnas (deslizar)';
  });

  // ==================== EXPORTAR HORARIO A IMAGEN PNG ====================
  els.btnDownloadImg.addEventListener('click', async () => {
    if (typeof html2canvas === 'undefined') {
      alert('La librería para exportar imágenes aún está cargando. Intenta en un segundo.');
      return;
    }
    const originalText = els.btnDownloadImg.textContent;
    els.btnDownloadImg.disabled = true;
    els.btnDownloadImg.textContent = 'Generando imagen...';

    try {
      const canvas = await html2canvas(els.scheduleExportArea, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true
      });
      const link = document.createElement('a');
      link.download = `mi-horario-sem${state.selectedSemester || ''}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error(err);
      alert('No se pudo generar la imagen. Intenta nuevamente.');
    } finally {
      els.btnDownloadImg.disabled = false;
      els.btnDownloadImg.textContent = originalText;
    }
  });
})();
