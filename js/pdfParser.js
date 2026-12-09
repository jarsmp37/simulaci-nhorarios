/**
 * pdfParser.js
 * Extrae horarios de Programación Académica (PDF de texto) y materias por semestre
 * del Mapa Gráfico (PDF de texto, imagen, Tesseract OCR en navegador, o Gemini Vision opcional).
 */

const PDFParser = (() => {
  if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  const DAY_NAMES = {
    L: 'Lunes',
    A: 'Martes',
    M: 'Miércoles',
    J: 'Jueves',
    V: 'Viernes',
    S: 'Sábado'
  };

  function parseTimeStr(t) {
    // Soporta "0800" o "08:00"
    const clean = t.replace(':', '').trim();
    const hh = parseInt(clean.slice(0, 2), 10);
    const mm = parseInt(clean.slice(2, 4), 10);
    return hh * 60 + mm;
  }

  function formatMinutes(mins) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  /**
   * Lee el PDF de Programación Académica y agrupa por NRC / Materia.
   */
  async function parseProgramacionAcademica(file, onProgress) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const totalPages = pdf.numPages;

    const rawRows = [];
    let detectedCareer = '';

    for (let p = 1; p <= totalPages; p++) {
      if (onProgress) {
        onProgress(Math.round((p / totalPages) * 35), `Leyendo horarios (página ${p}/${totalPages})...`);
      }

      const page = await pdf.getPage(p);
      const textContent = await page.getTextContent();

      // Agrupar items por coordenada Y (renglones)
      const linesMap = [];
      for (const item of textContent.items) {
        const str = item.str.trim();
        if (!str) continue;
        const x = item.transform[4];
        const y = item.transform[5];

        let line = linesMap.find((l) => Math.abs(l.y - y) < 3.5);
        if (!line) {
          line = { y, items: [] };
          linesMap.push(line);
        }
        line.items.push({ x, str });
      }

      // Ordenar renglones de arriba a abajo, items de izquierda a derecha
      linesMap.sort((a, b) => b.y - a.y);

      for (const line of linesMap) {
        line.items.sort((a, b) => a.x - b.x);
        const lineText = line.items.map((i) => i.str).join(' ').replace(/\s+/g, ' ').trim();

        // Detectar nombre de la carrera en el encabezado
        if (!detectedCareer && /INGENIER[ÍI]A|LICENCIATURA/i.test(lineText) && !/NRC/i.test(lineText)) {
          detectedCareer = lineText;
        }

        // Patrón estándar: NRC | Clave | Materia | Secc | Dias | Hora | Profesor
        const match = lineText.match(
          /^(\d{4,6})\s+([A-Z]{2,6}\s*\d{3,4})\s+(.+?)\s+([A-Z0-9]{2,4})\s+([LAMJVS]{1,6})\s+(\d{2}:?\d{2}-\d{2}:?\d{2})\s+(.+)$/i
        );

        if (match) {
          const [, nrc, clave, materia, secc, diasRaw, horaRaw, profesor] = match;
          const [startRaw, endRaw] = horaRaw.split('-');
          const startMin = parseTimeStr(startRaw);
          let endMin = parseTimeStr(endRaw);
          // Formato 0859, 0959, etc. Redondeamos :59 al minuto siguiente para bloques exactos
          if (endMin % 60 === 59) endMin += 1;

          const days = diasRaw
            .toUpperCase()
            .split('')
            .filter((d) => DAY_NAMES[d]);

          rawRows.push({
            nrc: nrc.trim(),
            clave: clave.replace(/\s+/g, ' ').trim(),
            materia: materia.trim(),
            secc: secc.trim(),
            days,
            diasRaw: diasRaw.toUpperCase(),
            startMin,
            endMin,
            horaLabel: `${formatMinutes(startMin)}-${formatMinutes(endMin === startMin ? endMin + 60 : endMin)}`,
            profesor: profesor.trim()
          });
        }
      }
    }

    // Agrupar filas por NRC (ya que una materia puede ocupar 1, 2 o más renglones)
    const groupsByNrc = new Map();
    for (const row of rawRows) {
      const key = `${row.nrc}_${row.clave}_${row.secc}`;
      if (!groupsByNrc.has(key)) {
        groupsByNrc.set(key, {
          id: key,
          nrc: row.nrc,
          clave: row.clave,
          materia: row.materia,
          secc: row.secc,
          profesor: row.profesor,
          sessions: []
        });
      }
      groupsByNrc.get(key).sessions.push({
        days: row.days,
        diasRaw: row.diasRaw,
        startMin: row.startMin,
        endMin: row.endMin,
        horaLabel: row.horaLabel
      });
    }

    // Agrupar grupos por nombre de materia único
    const subjectsMap = new Map();
    for (const group of groupsByNrc.values()) {
      const subjKey = SubjectMatcher.normalize(group.materia);
      if (!subjectsMap.has(subjKey)) {
        subjectsMap.set(subjKey, {
          key: subjKey,
          name: group.materia,
          clave: group.clave,
          groups: []
        });
      }
      subjectsMap.get(subjKey).groups.push(group);
    }

    return {
      career: detectedCareer || 'Mi Carrera',
      groups: Array.from(groupsByNrc.values()),
      subjects: Array.from(subjectsMap.values())
    };
  }

  /**
   * Renderiza una página de PDF a un canvas HTML.
   */
  async function renderPdfPageToCanvas(file, pageNum = 1, scale = 2.2) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport }).promise;
    return canvas;
  }

  /**
   * Convierte una imagen subida directamente a Canvas.
   */
  async function imageFileToCanvas(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        canvas.getContext('2d').drawImage(img, 0, 0);
        resolve(canvas);
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Análisis opcional con Gemini Vision API si el usuario proporcionó su API key.
   */
  async function parseMapaWithGemini(canvas, apiKey, onProgress) {
    if (onProgress) onProgress(60, 'Analizando Mapa Gráfico con Gemini Vision...');
    const base64Data = canvas.toDataURL('image/jpeg', 0.92).split(',')[1];

    const prompt = `Analiza este Mapa Gráfico curricular universitario.
Extrae TODAS las materias organizadas exactamente por su columna de Semestre (1, 2, 3, 4, 5, 6, 7, 8, 9, etc.).
Ignora los números pequeños de créditos/horas debajo de cada materia (como "3 2 0 6").
Devuelve ÚNICAMENTE un JSON válido con esta estructura exacta, sin markdown ni texto extra:
{
  "career": "Nombre de la carrera si aparece",
  "semesters": {
    "1": ["Materia 1", "Materia 2"],
    "2": ["Materia 3", "Materia 4"]
  }
}`;

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: 'image/jpeg', data: base64Data } }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json'
          }
        })
      }
    );

    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`Error Gemini API (${resp.status}): ${errText.slice(0, 140)}`);
    }

    const data = await resp.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error('Gemini no devolvió respuesta.');
    const parsed = JSON.parse(rawText);
    return parsed;
  }

  /**
   * Limpia y separa bloques de texto usando saltos verticales (bbox) y/o líneas de créditos.
   */
  function extractSubjectsFromColumnData(tesseractData, paSubjects) {
    const rawLines = (tesseractData.lines || [])
      .map((l) => ({
        text: (l.text || '').replace(/[|_~•]/g, ' ').replace(/\s+/g, ' ').trim(),
        y0: l.bbox ? l.bbox.y0 : 0,
        y1: l.bbox ? l.bbox.y1 : 0
      }))
      .filter((l) => l.text.length > 1)
      .sort((a, b) => a.y0 - b.y0);

    // Si por alguna razón no hay bbox, caer al texto plano
    if (rawLines.length === 0) {
      return extractSubjectsFromColumnText(tesseractData.text || '', paSubjects);
    }

    // Calcular altura mediana de línea para detectar saltos entre recuadros
    const heights = rawLines
      .map((l) => l.y1 - l.y0)
      .filter((h) => h > 4 && h < 80)
      .sort((a, b) => a - b);
    const medianH = heights.length ? heights[Math.floor(heights.length / 2)] : 16;

    const blocks = [];
    let currentLines = [];
    let prevY1 = null;

    for (const lineObj of rawLines) {
      const line = lineObj.text;
      const isCreditLine = /^[\d\s]{3,14}$/.test(line) && /\d/.test(line);
      const isNoise =
        /^(semestre|nivel|cr[eé]ditos|horas|divisi[oó]n|facultad|\d{1,2}|[A-K\(\)\[\]]{1,3})$/i.test(line) ||
        /70%|cr[eé]ditos/i.test(line);

      // Si hay un salto vertical grande respecto a la línea anterior, es otro recuadro de materia
      if (prevY1 !== null && lineObj.y0 - prevY1 > medianH * 0.85 && currentLines.length > 0) {
        blocks.push(currentLines.join(' '));
        currentLines = [];
      }

      if (isCreditLine) {
        if (currentLines.length > 0) {
          blocks.push(currentLines.join(' '));
          currentLines = [];
        }
        prevY1 = lineObj.y1;
        continue;
      }

      if (isNoise) {
        prevY1 = lineObj.y1;
        continue;
      }

      currentLines.push(line);
      prevY1 = lineObj.y1;
    }

    if (currentLines.length > 0) {
      blocks.push(currentLines.join(' '));
    }

    return normalizeAndSplitBlocks(blocks, paSubjects);
  }

  /**
   * Respaldo basado en texto plano (usado para PDFs de texto o si no hay bbox).
   */
  function extractSubjectsFromColumnText(columnText, paSubjects) {
    const lines = columnText
      .split('\n')
      .map((l) => l.replace(/[|_~•]/g, ' ').replace(/\s+/g, ' ').trim())
      .filter((l) => l.length > 1);

    const blocks = [];
    let currentLines = [];

    for (const line of lines) {
      const isCreditLine = /^[\d\s]{3,12}$/.test(line) && /\d/.test(line);
      const isNoise =
        /^(semestre|nivel|cr[eé]ditos|horas|divisi[oó]n|facultad|\d{1,2}|[A-K])$/i.test(line) ||
        /70%|cr[eé]ditos/i.test(line);

      if (isCreditLine) {
        if (currentLines.length > 0) {
          blocks.push(currentLines.join(' '));
          currentLines = [];
        }
        continue;
      }

      if (isNoise) continue;
      currentLines.push(line);
    }

    if (currentLines.length > 0) {
      blocks.push(currentLines.join(' '));
    }

    return normalizeAndSplitBlocks(blocks, paSubjects);
  }

  function normalizeAndSplitBlocks(blocks, paSubjects) {
    const cleaned = [];
    for (const rawBlock of blocks) {
      const text = SubjectMatcher.cleanOcrNoise(
        rawBlock
          .replace(/\b(horas de|teor[ií]a|laboratorio|trabajo independiente|n[uú]mero de cr[eé]ditos)\b/gi, '')
          .replace(/\s+/g, ' ')
          .trim()
      );

      if (text.length < 4) continue;

      // 1. Intentar match directo con una materia de PA
      const paMatch = SubjectMatcher.findBestPAOverlap(text, paSubjects, 0.65);
      if (paMatch) {
        if (!cleaned.some((c) => SubjectMatcher.similarity(c, paMatch.match.name) > 0.88)) {
          cleaned.push(paMatch.match.name);
        }
        continue;
      }

      // 2. Si no hubo match directo y el bloque es largo, intentar separar materias concatenadas
      if (text.length > 30) {
        const splitNames = SubjectMatcher.splitConcatenatedSubjects(text, paSubjects);
        if (splitNames && splitNames.length > 0) {
          for (const sn of splitNames) {
            if (!cleaned.some((c) => SubjectMatcher.similarity(c, sn) > 0.88)) {
              cleaned.push(sn);
            }
          }
          continue;
        }
      }

      // 3. Ignorar fragmentos cortos o palabras de leyenda del diagrama (ej. "Tras", "Horas", "Nivel")
      const normText = SubjectMatcher.normalize(text);
      const isLegendNoise =
        text.length < 6 ||
        /^(tras|horas|teoria|laboratorio|trabajo|independiente|numero|creditos|nivel|basico|formativo|semestre|vinculacion)$/i.test(
          normText
        ) ||
        (!normText.includes(' ') && text.length < 9);
      if (isLegendNoise) continue;

      // 4. Guardar nombre formateado (ej. optativas o materias sin grupo en este periodo)
      const finalName = toTitleCase(text);
      if (!cleaned.some((c) => SubjectMatcher.similarity(c, finalName) > 0.88)) {
        cleaned.push(finalName);
      }
    }

    return cleaned;
  }

  function toTitleCase(str) {
    return str
      .toLowerCase()
      .split(' ')
      .map((w, idx) => {
        if (idx > 0 && ['de', 'del', 'la', 'las', 'el', 'los', 'y', 'para', 'con', 'a', 'en', 'sus'].includes(w)) {
          return w;
        }
        if (['i', 'ii', 'iii', 'iv', 'v', 'fgu'].includes(w)) {
          return w.toUpperCase();
        }
        return w.charAt(0).toUpperCase() + w.slice(1);
      })
      .join(' ');
  }

  /**
   * Analiza un Mapa Gráfico PDF con texto incrustado usando PDF.js.
   */
  async function tryParseMapaTextPdf(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const page = await pdf.getPage(1);
    const textContent = await page.getTextContent();
    if (textContent.items.length < 20) return null; // Es imagen sin texto

    const viewport = page.getViewport({ scale: 1 });
    const semesters = {};
    for (let s = 1; s <= 9; s++) semesters[String(s)] = [];

    // Buscar coordenadas X de los encabezados "1", "2", ..., "9"
    const headerNums = textContent.items
      .filter((it) => /^[1-9]$/.test(it.str.trim()) && it.transform[5] > viewport.height * 0.78)
      .map((it) => ({ sem: it.str.trim(), x: it.transform[4] }))
      .sort((a, b) => a.x - b.x);

    if (headerNums.length < 4) return null;

    // Agrupar textos en columnas por cercanía en X
    const colItems = {};
    for (const h of headerNums) colItems[h.sem] = [];

    for (const it of textContent.items) {
      const str = it.str.trim();
      if (!str) continue;
      const x = it.transform[4];
      const y = it.transform[5];
      if (y > viewport.height * 0.85) continue;

      let nearest = headerNums[0];
      let minDist = Math.abs(x - nearest.x);
      for (const h of headerNums) {
        const d = Math.abs(x - h.x);
        if (d < minDist) {
          minDist = d;
          nearest = h;
        }
      }
      colItems[nearest.sem].push({ y, str });
    }

    for (const sem of Object.keys(colItems)) {
      colItems[sem].sort((a, b) => b.y - a.y);
      const joined = colItems[sem].map((i) => i.str).join('\n');
      semesters[sem] = joined;
    }

    return semesters;
  }

  /**
   * Analiza el Mapa Gráfico por columnas usando Tesseract.js (100% cliente, sin API).
   */
  async function parseMapaWithTesseract(canvas, paSubjects, onProgress) {
    const w = canvas.width;
    const h = canvas.height;

    // En los mapas gráficos curriculares, los semestres 1..9 están distribuidos horizontalmente
    // entre ~13% y ~91% del ancho, y verticalmente entre ~11% y ~95% de la altura.
    const startX = Math.floor(w * 0.135);
    const endX = Math.floor(w * 0.905);
    const startY = Math.floor(h * 0.11);
    const bodyHeight = Math.floor(h * 0.85);
    const numCols = 9;
    const colWidth = Math.floor((endX - startX) / numCols);

    const worker = await Tesseract.createWorker('spa', 1, {
      logger: () => {}
    });

    const semesters = {};

    try {
      for (let i = 0; i < numCols; i++) {
        const semNum = String(i + 1);
        if (onProgress) {
          const pct = 40 + Math.round(((i + 1) / numCols) * 55);
          onProgress(pct, `Leyendo materias de ${semNum}° semestre del Mapa Gráfico...`);
        }

        // Recortar columna con un pequeño margen horizontal para no cortar bordes
        const sx = Math.max(0, startX + i * colWidth - 6);
        const sw = Math.min(w - sx, colWidth + 12);

        const colCanvas = document.createElement('canvas');
        colCanvas.width = sw;
        colCanvas.height = bodyHeight;
        const cctx = colCanvas.getContext('2d');
        cctx.fillStyle = '#ffffff';
        cctx.fillRect(0, 0, sw, bodyHeight);
        cctx.drawImage(canvas, sx, startY, sw, bodyHeight, 0, 0, sw, bodyHeight);

        const { data } = await worker.recognize(colCanvas);
        semesters[semNum] = extractSubjectsFromColumnData(data, paSubjects);
      }
    } finally {
      await worker.terminate();
    }

    return { semesters };
  }

  /**
   * Punto de entrada principal para analizar el Mapa Gráfico.
   */
  async function parseMapaGrafico(file, paSubjects, geminiApiKey, onProgress) {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

    // 1. Si es PDF con texto seleccionable y NO hay Gemini key, intentar lectura directa
    if (isPdf && !geminiApiKey) {
      if (onProgress) onProgress(42, 'Verificando texto del Mapa Gráfico...');
      const textCols = await tryParseMapaTextPdf(file);
      if (textCols) {
        const semesters = {};
        for (const [sem, colText] of Object.entries(textCols)) {
          semesters[sem] = extractSubjectsFromColumnText(colText, paSubjects);
        }
        return { semesters };
      }
    }

    // 2. Renderizar página 1 del PDF (o imagen) a Canvas de alta resolución
    if (onProgress) onProgress(45, 'Preparando imagen del Mapa Gráfico...');
    const canvas = isPdf ? await renderPdfPageToCanvas(file, 1, 2.3) : await imageFileToCanvas(file);

    // 3. Si el usuario puso Gemini API key, usar Vision API
    if (geminiApiKey && geminiApiKey.trim()) {
      try {
        return await parseMapaWithGemini(canvas, geminiApiKey.trim(), onProgress);
      } catch (err) {
        console.warn('Gemini falló, usando OCR local como respaldo:', err);
      }
    }

    // 4. OCR local con Tesseract.js por columnas + emparejamiento con Programación Académica
    return await parseMapaWithTesseract(canvas, paSubjects, onProgress);
  }

  return {
    DAY_NAMES,
    parseProgramacionAcademica,
    parseMapaGrafico
  };
})();
