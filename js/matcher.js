/**
 * matcher.js
 * Normalización y emparejamiento inteligente entre nombres del Mapa Gráfico
 * y nombres (a veces truncados o sin acentos) de la Programación Académica BUAP.
 */

const SubjectMatcher = (() => {
  const STOPWORDS = new Set([
    'de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'en', 'a', 'para', 'con', 'sus', 'su', 'al'
  ]);

  const ABBREV_MAP = [
    [/\baplicacio\b/g, 'aplicaciones'],
    [/\baplic\.?\b/g, 'aplicaciones'],
    [/\bapl\.?\b/g, 'aplicaciones'],
    [/\bestadis\.?\b/g, 'estadistica'],
    [/\bestad\.?\b/g, 'estadistica'],
    [/\bavanz\.?\b/g, 'avanzada'],
    [/\bintro\.?\b/g, 'introduccion'],
    [/\bgral\.?\b/g, 'general'],
    [/\bfgu\b/g, 'formacion general universitaria'],
    [/\balgoritm\.?\b/g, 'algoritmos'],
    [/\bdiseno\b/g, 'diseno'],
    [/\bprogramacion\b/g, 'programacion'],
    [/\bmatematica\b/g, 'matematicas']
  ];

  // Ruido común de flechas/conectores OCR al inicio o final (ej. "LI Inglés II", "Ec J")
  function cleanOcrNoise(str) {
    if (!str) return '';
    return str
      .replace(/^[\s|[\](){}<>.,;:'"~•_=+-]+/, '')
      .replace(/[\s|[\](){}<>.,;:'"~•_=+-]+$/, '')
      // Quitar artefactos de 1-2 letras al inicio (como "LI ", "I ", "B) ") excepto si es "I " al final
      .replace(/^(?:[ILJ|()[\]]{1,2}\s+)+/i, '')
      .replace(/\s+(?:ec|j|n|b|c|d|e|f|g|h|k)\)?$/i, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalize(str) {
    if (!str) return '';
    let s = cleanOcrNoise(str)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // quitar acentos
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    for (const [regex, replacement] of ABBREV_MAP) {
      s = s.replace(regex, replacement);
    }
    // Normalizar numerales romanos mal leídos por OCR al final o entre palabras (ej. "Il" -> "ii", "Ill" -> "iii", "1V" -> "iv")
    s = s
      .replace(/\b(?:il|li|ll|11)\b/g, 'ii')
      .replace(/\b(?:ill|iil|lii|lll|111)\b/g, 'iii')
      .replace(/\b1v\b/g, 'iv');
    return s.replace(/\s+/g, ' ').trim();
  }

  function tokenize(str) {
    const norm = normalize(str);
    if (!norm) return [];
    return norm.split(' ').filter((t) => t.length > 0 && !STOPWORDS.has(t));
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
      }
    }
    return dp[a.length][b.length];
  }

  function tokenSimilarity(t1, t2) {
    if (t1 === t2) return 1;
    const romanMap = { i: '1', ii: '2', iii: '3', iv: '4', v: '5' };
    if ((romanMap[t1] && romanMap[t1] === t2) || (romanMap[t2] && romanMap[t2] === t1)) {
      return 1;
    }
    if (t1.length >= 4 && t2.length >= 4 && (t1.startsWith(t2) || t2.startsWith(t1))) {
      return 0.92;
    }
    const maxLen = Math.max(t1.length, t2.length);
    if (maxLen <= 2) return 0;
    const dist = levenshtein(t1, t2);
    const sim = 1 - dist / maxLen;
    return sim >= 0.72 ? sim : 0;
  }

  /**
   * Calcula similitud entre 0 y 1 entre dos nombres de materia.
   */
  function similarity(nameA, nameB) {
    const normA = normalize(nameA);
    const normB = normalize(nameB);
    if (!normA || !normB) return 0;
    if (normA === normB) return 1;

    const tokensA = tokenize(nameA);
    const tokensB = tokenize(nameB);
    if (!tokensA.length || !tokensB.length) return 0;

    // Verificar que si hay un numeral romano o número al final (I, II, III, IV), coincida exactamente
    const numTokens = new Set(['i', 'ii', 'iii', 'iv', 'v', '1', '2', '3', '4', '5']);
    const endA = tokensA[tokensA.length - 1];
    const endB = tokensB[tokensB.length - 1];
    if (numTokens.has(endA) || numTokens.has(endB)) {
      if (tokenSimilarity(endA, endB) < 0.99) {
        return 0.1;
      }
    }

    let scoreSum = 0;
    for (const ta of tokensA) {
      let best = 0;
      for (const tb of tokensB) {
        const s = tokenSimilarity(ta, tb);
        if (s > best) best = s;
      }
      scoreSum += best;
    }
    const forward = scoreSum / tokensA.length;

    let revSum = 0;
    for (const tb of tokensB) {
      let best = 0;
      for (const ta of tokensA) {
        const s = tokenSimilarity(tb, ta);
        if (s > best) best = s;
      }
      revSum += best;
    }
    const backward = revSum / tokensB.length;

    return (forward + backward) / 2;
  }

  /**
   * Dada una materia del Mapa Gráfico y la lista de materias únicas de la Programación Académica,
   * devuelve el mejor match si supera el umbral.
   */
  function findBestPAOverlap(mapaSubjectName, paSubjectsList, threshold = 0.65) {
    let bestMatch = null;
    let bestScore = 0;
    for (const paSubj of paSubjectsList) {
      const score = similarity(mapaSubjectName, paSubj.name);
      if (score > bestScore) {
        bestScore = score;
        bestMatch = paSubj;
      }
    }
    return bestScore >= threshold ? { match: bestMatch, score: bestScore } : null;
  }

  /**
   * Si un bloque de OCR concatenó 2 o más materias (ej. "Algebra Lineal ... Calculo Diferencial ..."),
   * busca qué materias de la PA aparecen dentro del texto y las separa.
   */
  function splitConcatenatedSubjects(longText, paSubjectsList) {
    const normText = normalize(longText);
    const found = [];

    for (const paSubj of paSubjectsList) {
      const paTokens = tokenize(paSubj.name);
      if (paTokens.length === 0) continue;

      // Buscar posición aproximada del primer token significativo en el texto normalizado
      const textTokens = normText.split(' ');
      let matchedTokens = 0;
      let firstPos = -1;

      for (const pt of paTokens) {
        for (let idx = 0; idx < textTokens.length; idx++) {
          if (tokenSimilarity(pt, textTokens[idx]) >= 0.85) {
            matchedTokens++;
            if (firstPos === -1) firstPos = idx;
            break;
          }
        }
      }

      const coverage = matchedTokens / paTokens.length;
      // Si casi todos los tokens de la materia PA están presentes (y si tiene numeral final, verificarlo)
      if (coverage >= 0.85) {
        const lastToken = paTokens[paTokens.length - 1];
        const numTokens = new Set(['i', 'ii', 'iii', 'iv', 'v', '1', '2', '3', '4', '5']);
        if (numTokens.has(lastToken)) {
          // Asegurar que el numeral esté cerca de la ocurrencia
          const slice = textTokens.slice(firstPos, firstPos + paTokens.length + 3);
          if (!slice.some((t) => tokenSimilarity(lastToken, t) >= 0.99)) {
            continue;
          }
        }
        found.push({ pos: firstPos, name: paSubj.name });
      }
    }

    if (found.length >= 2) {
      found.sort((a, b) => a.pos - b.pos);
      // Eliminar duplicados
      const unique = [];
      for (const f of found) {
        if (!unique.includes(f.name)) unique.push(f.name);
      }
      return unique;
    }
    return null;
  }

  return {
    cleanOcrNoise,
    normalize,
    similarity,
    findBestPAOverlap,
    splitConcatenatedSubjects
  };
})();
