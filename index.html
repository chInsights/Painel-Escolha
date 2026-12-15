const firebaseConfig = {
  apiKey: "AIzaSyD8xIc7gLsG_u2E4GjZ1a9lA2_zUsvbs04",
  authDomain: "pcp-mtg-fab.firebaseapp.com",
  projectId: "pcp-mtg-fab",
  storageBucket: "pcp-mtg-fab.firebasestorage.app",
  messagingSenderId: "749171419070",
  appId: "1:749171419070:web:a0c92919c443f5c1f1fbef"
};

const COLLECTION_NAME = "pcp_escolha_fornos";
let db = null;

let rawRows = [];
let availableDates = [];
let currentTab = 'todas';
let lastUploadedSignature = '';
let renderDebounceTimer = null;

function setPasso(msg, statusTexto = null) {
  const meta = document.getElementById('planoCloudMeta');
  if (meta) meta.textContent = msg;
  const st = document.getElementById('planoStatus');
  if (st && statusTexto) st.textContent = statusTexto;
}

function abrirSeletor(inputId) {
  setPasso("Abrindo seletor de arquivo...", "Selecionar");
  const inp = document.getElementById(inputId);
  if (inp) inp.click();
}

function setupDragAndDrop(cardId, handlerFn) {
  const card = document.getElementById(cardId);
  if (!card) return;
  card.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.stopPropagation();
    card.classList.add('dragover');
  });
  card.addEventListener('dragleave', (e) => {
    e.preventDefault();
    card.classList.remove('dragover');
  });
  card.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    card.classList.remove('dragover');
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      handlerFn(e.dataTransfer.files[0]);
    }
  });
}

setupDragAndDrop('cardPlano', processarArquivoPlano);

document.getElementById('inputPlano').addEventListener('change', (e) => {
  if (e.target.files && e.target.files[0]) {
    const arq = e.target.files[0];
    e.target.value = '';
    processarArquivoPlano(arq);
  }
});

// =========================================================================
// CONTROLES DE INTERFACE E FILTROS (COM DEBOUNCE PARA NÃO PESAR)
// =========================================================================
const searchInput = document.getElementById('searchInput');
const btnClearSearch = document.getElementById('btnClearSearch');
const quickOrderInput = document.getElementById('quickOrderInput');
const btnClearQuickOrder = document.getElementById('btnClearQuickOrder');

function agendarRender() {
  clearTimeout(renderDebounceTimer);
  renderDebounceTimer = setTimeout(renderTable, 120);
}

searchInput.addEventListener('input', () => {
  btnClearSearch.style.display = searchInput.value.trim() ? 'inline-block' : 'none';
  agendarRender();
});

if (quickOrderInput) {
  quickOrderInput.addEventListener('input', () => {
    btnClearQuickOrder.style.display = quickOrderInput.value.trim() ? 'inline-block' : 'none';
    agendarRender();
  });
}

function limparBusca() {
  searchInput.value = '';
  btnClearSearch.style.display = 'none';
  searchInput.focus();
  renderTable();
}

function limparBuscaRapida() {
  if (!quickOrderInput) return;
  quickOrderInput.value = '';
  btnClearQuickOrder.style.display = 'none';
  quickOrderInput.focus();
  renderTable();
}

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentTab = btn.dataset.tab;
    renderTable();
  });
});

// =========================================================================
// FUNÇÕES AUXILIARES
// =========================================================================
function inferYearForMonth(monthNum) {
  const now = new Date();
  let year = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (currentMonth === 12 && monthNum === 1) year += 1;
  else if (currentMonth === 1 && monthNum === 12) year -= 1;
  return year;
}

function parseExcelDate(val) {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number' && val > 20000 && val < 90000) {
    const utcDays = Math.floor(val - 25569);
    const dateObj = new Date(utcDays * 86400 * 1000);
    return dateObj.toISOString().split('T')[0];
  }
  const str = String(val).trim();
  const numAsStr = Number(str);
  if (!isNaN(numAsStr) && numAsStr > 20000 && numAsStr < 90000) {
    const utcDays = Math.floor(numAsStr - 25569);
    const dateObj = new Date(utcDays * 86400 * 1000);
    return dateObj.toISOString().split('T')[0];
  }
  const brMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (brMatch) {
    return `${brMatch[3]}-${brMatch[2].padStart(2, '0')}-${brMatch[1].padStart(2, '0')}`;
  }
  const brShort = str.match(/^(\d{1,2})\/(\d{1,2})$/);
  if (brShort) {
    const monthNum = parseInt(brShort[2], 10);
    const year = inferYearForMonth(monthNum);
    return `${year}-${brShort[2].padStart(2, '0')}-${brShort[1].padStart(2, '0')}`;
  }
  const meses = { jan:'01', fev:'02', mar:'03', abr:'04', mai:'05', jun:'06', jul:'07', ago:'08', set:'09', out:'10', nov:'11', dez:'12' };
  const ptMatch = str.toLowerCase().match(/^(\d{1,2})[-\/.]([a-z]{3})$/);
  if (ptMatch && meses[ptMatch[2]]) {
    const monthNum = parseInt(meses[ptMatch[2]], 10);
    const year = inferYearForMonth(monthNum);
    return `${year}-${meses[ptMatch[2]]}-${ptMatch[1].padStart(2, '0')}`;
  }
  return null;
}

function formatDateBR(iso) {
  if (!iso || iso === 'SEM_DATA') return '—';
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}

function parseNumber(val) {
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  if (val === null || val === undefined) return 0;
  const str = String(val).trim();
  if (str === '-' || str === '') return 0;
  if (str.includes(',') && str.includes('.')) {
    return parseFloat(str.replace(/\./g, '').replace(',', '.')) || 0;
  }
  if (str.includes(',')) {
    return parseFloat(str.replace(',', '.')) || 0;
  }
  if (/^\d{1,3}(\.\d{3})+$/.test(str)) {
    return parseFloat(str.replace(/\./g, '')) || 0;
  }
  return parseFloat(str.replace(/[^\d.-]/g, '')) || 0;
}

function formatQty(val, decimals = 0) {
  return Number(val || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function normalizeKey(str) {
  return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getNowBR() {
  return new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

// =========================================================================
// LEITURA DO ARQUIVO (GUIA "Programação fornos" - APENAS 1 ABA)
// =========================================================================
function processarArquivoPlano(file) {
  if (typeof XLSX === 'undefined') {
    alert('Biblioteca SheetJS (XLSX) não carregou. Verifique a conexão ou recarregue com Ctrl+Shift+R.');
    setPasso("Erro: SheetJS não carregou.", "Erro");
    return;
  }

  setPasso(`Lendo arquivo "${file.name}"...`, "Lendo...");
  const reader = new FileReader();

  reader.onerror = () => {
    setPasso("Erro ao ler o arquivo no navegador.", "Erro");
  };

  reader.onload = (evt) => {
    setTimeout(() => {
      try {
        const buffer = evt.target.result;
        const metaWb = XLSX.read(buffer, { type: 'array', bookSheets: true });
        const sheetNames = metaWb.SheetNames || [];
        const sheetName = sheetNames.find(n => normalizeKey(n).includes('programacao fornos'))
          || sheetNames.find(n => normalizeKey(n).includes('forno'))
          || sheetNames[0];

        setPasso(`Extraindo guia "${sheetName}"...`, "Lendo...");
        const wb = XLSX.read(buffer, { type: 'array', sheets: [sheetName] });
        const ws = wb.Sheets[sheetName];
        const matrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

        let headerIdx = matrix.findIndex(row =>
          row.some(cell => normalizeKey(cell) === 'local') &&
          row.some(cell => normalizeKey(cell) === 'sku')
        );

        if (headerIdx === -1) {
          alert('Não encontrei os cabeçalhos "LOCAL" e "SKU" na guia "' + sheetName + '".');
          setPasso(`Cabeçalhos LOCAL/SKU não encontrados em "${sheetName}".`, "Erro");
          return;
        }

        const rawHeaders = matrix[headerIdx];
        const headers = rawHeaders.map(h => normalizeKey(h));

        const col = {
          local: headers.findIndex(h => h === 'local'),
          maq: headers.findIndex(h => h === 'maq'),
          art: headers.findIndex(h => h === 'art.' || h === 'art'),
          inicio: headers.findIndex(h => h === 'inicio'),
          fim: headers.findIndex(h => h === 'fim'),
          ordem: headers.findIndex(h => h === 'ordem'),
          sku: headers.findIndex(h => h === 'sku'),
          descricao: headers.findIndex(h => h === 'descricao'),
          classe: headers.findIndex(h => h === 'classe'),
          tipo: headers.findIndex(h => h === 'tipo'),
          totalCxPl: headers.findIndex(h => h.includes('total programado cx') || h.includes('total programado cx/pl')),
          totalDzs: headers.findIndex(h => h.includes('total programado dz')),
          pendenteCxPl: headers.findIndex(h => h.includes('pendente cx')),
          obs: headers.findIndex(h => h === 'obs')
        };

        const dayCols = [];
        for (let c = 0; c < rawHeaders.length; c++) {
          const iso = parseExcelDate(rawHeaders[c]);
          if (iso && c !== col.inicio && c !== col.fim) {
            dayCols.push({ colIdx: c, dataIso: iso });
          }
        }

        const dateSet = new Set(dayCols.map(d => d.dataIso));
        const parsedRows = [];

        for (let i = headerIdx + 1; i < matrix.length; i++) {
          const r = matrix[i];
          const sku = String(r[col.sku] || '').trim();
          const descricao = String(r[col.descricao] || '').trim();
          const local = String(r[col.local] || '').trim();

          if (!sku && !descricao) continue;
          if (!local && !sku) continue;

          const maq = String(r[col.maq] || '').trim();
          const art = String(r[col.art] || '').trim();
          const inicioIso = parseExcelDate(r[col.inicio]) || 'SEM_DATA';
          const fimIso = parseExcelDate(r[col.fim]) || 'SEM_DATA';
          if (inicioIso !== 'SEM_DATA') dateSet.add(inicioIso);
          if (fimIso !== 'SEM_DATA') dateSet.add(fimIso);

          const ordem = String(r[col.ordem] || '').trim();
          const classe = String(r[col.classe] || '').trim().toUpperCase();
          const tipo = String(r[col.tipo] || '').trim().toUpperCase();

          const totalOrdem = col.totalCxPl >= 0 ? parseNumber(r[col.totalCxPl]) : 0;
          const totalDzs = col.totalDzs >= 0 ? parseNumber(r[col.totalDzs]) : 0;
          const pendente = col.pendenteCxPl >= 0 ? parseNumber(r[col.pendenteCxPl]) : totalOrdem;
          const obs = col.obs >= 0 ? String(r[col.obs] || '').trim() : '';

          const dailyMap = {};
          dayCols.forEach(dc => {
            const val = parseNumber(r[dc.colIdx]);
            if (val > 0) {
              dailyMap[dc.dataIso] = val;
            }
          });

          const realSap = 0;
          const pctOrdem = totalOrdem > 0 ? Math.min(100, Math.round((realSap / totalOrdem) * 100)) : 0;
          const programadoZero = totalOrdem <= 0 && Object.keys(dailyMap).length === 0;
          const foraDoProgramado = classe === 'SEMI' && programadoZero && realSap > 0;

          const rowObj = {
            rowIndex: i + 1,
            local,
            maq,
            art,
            inicioIso,
            fimIso,
            ordem,
            sku,
            descricao,
            classe,
            tipo,
            totalOrdem,
            totalDzs,
            realSap,
            pendente,
            pctOrdem,
            foraDoProgramado,
            obs,
            dailyMap
          };
          rowObj.periodoInfo = computeRowPeriodoInfo(rowObj);
          parsedRows.push(rowObj);
        }

        rawRows = parsedRows;
        availableDates = Array.from(dateSet).sort();

        document.getElementById('cardPlano').classList.add('loaded');
        document.getElementById('planoFileName').textContent = `${file.name} • Guia "${sheetName}" (${rawRows.length} itens)`;
        document.getElementById('planoStatus').textContent = 'Carregado ✓';

        popularFiltrosDinamicos();
        updateKpisAndCounts();
        renderTable();

        const assinatura = `${file.name}_${file.size}_${parsedRows.length}`;
        if (assinatura !== lastUploadedSignature) {
          lastUploadedSignature = assinatura;
          setPasso(`Carregado (${rawRows.length} itens). Sincronizando nuvem...`, 'Carregado ✓');
          savePlanoToCloud(file.name, sheetName, parsedRows);
        } else {
          setPasso(`Carregado (${rawRows.length} itens).`, 'Carregado ✓');
        }
      } catch (err) {
        console.error(err);
        alert('Erro ao ler a planilha: ' + err.message);
        setPasso("Erro ao processar: " + err.message, "Erro");
      }
    }, 30);
  };

  reader.readAsArrayBuffer(file);
}

// =========================================================================
// FIREBASE FIRESTORE
// =========================================================================
async function savePlanoToCloud(fileName, sheetName, rows) {
  if (!db) return;
  const badge = document.getElementById('cloudBadge');
  const meta = document.getElementById('planoCloudMeta');
  badge.className = "cloud-badge syncing";
  badge.textContent = "🔄 Salvando na nuvem...";

  try {
    const CHUNK_SIZE = 500;
    const totalChunks = Math.ceil(rows.length / CHUNK_SIZE) || 1;
    const nowStr = getNowBR();

    for (let c = 0; c < totalChunks; c++) {
      const slice = rows.slice(c * CHUNK_SIZE, (c + 1) * CHUNK_SIZE);
      await db.collection(COLLECTION_NAME).doc(`plano_chunk_${c}`).set({ rows: slice });
    }

    await db.collection(COLLECTION_NAME).doc("plano_meta").set({
      fileName,
      sheetName,
      updatedAt: nowStr,
      totalRows: rows.length,
      totalChunks
    });

    badge.className = "cloud-badge online";
    badge.textContent = "☁️ Nuvem Sincronizada";
    if (meta) meta.textContent = `☁️ Salvo na nuvem em ${nowStr}`;
  } catch (err) {
    console.error("Erro ao salvar na nuvem:", err);
    badge.className = "cloud-badge offline";
    badge.textContent = "⚠️ Modo Local (erro nuvem)";
    if (meta) meta.textContent = `Erro nuvem: ${err.code || err.message}`;
  }
}

async function initCloudSync() {
  const badge = document.getElementById('cloudBadge');
  if (typeof firebase === 'undefined') {
    badge.className = "cloud-badge offline";
    badge.textContent = "⚠️ Modo Local";
    return;
  }

  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    db = firebase.firestore();

    const metaSnap = await db.collection(COLLECTION_NAME).doc("plano_meta").get();
    if (metaSnap.exists) {
      const meta = metaSnap.data();
      let allRows = [];
      for (let c = 0; c < (meta.totalChunks || 1); c++) {
        const chunkSnap = await db.collection(COLLECTION_NAME).doc(`plano_chunk_${c}`).get();
        if (chunkSnap.exists) {
          allRows = allRows.concat(chunkSnap.data().rows || []);
        }
      }

      if (allRows.length > 0 && rawRows.length === 0) {
        const dateSet = new Set();
        rawRows = allRows.map(r => {
          const dailyMap = r.dailyMap || {};
          Object.keys(dailyMap).forEach(d => dateSet.add(d));
          if (r.inicioIso && r.inicioIso !== 'SEM_DATA') dateSet.add(r.inicioIso);
          if (r.fimIso && r.fimIso !== 'SEM_DATA') dateSet.add(r.fimIso);
          const programadoZero = (r.totalOrdem || 0) <= 0 && Object.keys(dailyMap).length === 0;
          const foraDoProgramado = r.classe === 'SEMI' && programadoZero && (r.realSap || 0) > 0;
          const rowObj = {
            ...r,
            dailyMap,
            foraDoProgramado
          };
          rowObj.periodoInfo = computeRowPeriodoInfo(rowObj);
          return rowObj;
        });
        availableDates = Array.from(dateSet).sort();

        document.getElementById('cardPlano').classList.add('loaded');
        document.getElementById('planoFileName').textContent = `${meta.fileName} • Guia "${meta.sheetName || 'Programação fornos'}" (${rawRows.length} itens)`;
        document.getElementById('planoCloudMeta').textContent = `☁️ Carregado da nuvem (${meta.updatedAt})`;
        document.getElementById('planoStatus').textContent = 'Na Nuvem ✓';

        popularFiltrosDinamicos();
        updateKpisAndCounts();
        renderTable();
      }
    } else {
      document.getElementById('planoCloudMeta').textContent = "Nenhuma planilha salva ainda. Selecione o Excel acima.";
    }

    badge.className = "cloud-badge online";
    badge.textContent = "☁️ Nuvem Conectada";
  } catch (err) {
    console.error("Erro ao conectar Firebase:", err);
    badge.className = "cloud-badge offline";
    badge.textContent = "⚠️ Modo Local";
  }
}

// =========================================================================
// CÁLCULOS DE PERÍODO (PEC), TOTAL ORDEM (CX/PL), CARDS E TABELA
// =========================================================================
function computeRowPeriodoInfo(row) {
  const entries = Object.entries(row.dailyMap || {}).sort((a, b) => a[0].localeCompare(b[0]));

  let startIso = row.inicioIso && row.inicioIso !== 'SEM_DATA' ? row.inicioIso : null;
  let endIso = row.fimIso && row.fimIso !== 'SEM_DATA' ? row.fimIso : null;

  if (!startIso && entries.length > 0) startIso = entries[0][0];
  if (!endIso && entries.length > 0) endIso = entries[entries.length - 1][0];
  if (startIso && endIso && startIso > endIso) {
    const tmp = startIso;
    startIso = endIso;
    endIso = tmp;
  }

  let somaPeriodoPec = 0;
  entries.forEach(([iso, qtd]) => {
    const dentroInicio = !startIso || iso >= startIso;
    const dentroFim = !endIso || iso <= endIso;
    if (dentroInicio && dentroFim) {
      somaPeriodoPec += qtd;
    }
  });

  if (somaPeriodoPec === 0 && entries.length > 0 && !startIso && !endIso) {
    somaPeriodoPec = entries.reduce((acc, [, v]) => acc + v, 0);
  }

  const labelPeriodo = (startIso && endIso)
    ? `${formatDateBR(startIso)} a ${formatDateBR(endIso)}`
    : 'Período inteiro';

  return { somaPeriodoPec, labelPeriodo, startIso, endIso };
}

function getRowPeriodoInfo(row) {
  return row.periodoInfo || computeRowPeriodoInfo(row);
}

function rowCoversDate(row, targetIso) {
  if (!targetIso || targetIso === 'TODAS') return true;
  const pInfo = getRowPeriodoInfo(row);
  if (pInfo.startIso && pInfo.endIso) {
    return targetIso >= pInfo.startIso && targetIso <= pInfo.endIso;
  }
  if (pInfo.startIso) return targetIso >= pInfo.startIso;
  if (pInfo.endIso) return targetIso <= pInfo.endIso;
  return Boolean(row.dailyMap && row.dailyMap[targetIso] > 0);
}

function popularFiltrosDinamicos() {
  const locais = Array.from(new Set(rawRows.map(r => r.local).filter(Boolean))).sort();
  const tipos = Array.from(new Set(rawRows.map(r => r.tipo).filter(Boolean))).sort();

  const selLocal = document.getElementById('filterLocal');
  if (selLocal && locais.length > 0) {
    selLocal.innerHTML = `<option value="TODOS">Local: Todos</option>` +
      locais.map(l => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join('');
  }

  const selTipo = document.getElementById('filterTipo');
  if (selTipo && tipos.length > 0) {
    selTipo.innerHTML = `<option value="TODOS">Tipo: Todos</option>` +
      tipos.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
  }

  const selData = document.getElementById('filterDataDia');
  if (selData) {
    const atual = selData.value || 'TODAS';
    selData.innerHTML = `<option value="TODAS">Data: Todas</option>` +
      availableDates.map(iso => `<option value="${iso}">${formatDateBR(iso)}</option>`).join('');
    selData.value = Array.from(selData.options).some(o => o.value === atual) ? atual : 'TODAS';
  }
}

function updateKpisAndCounts() {
  const semiRows = rawRows.filter(r => r.classe === 'SEMI');
  const acabRows = rawRows.filter(r => r.classe === 'ACAB');
  const foraProgRows = rawRows.filter(r => r.foraDoProgramado);

  const totalSemiPl = semiRows.reduce((acc, r) => acc + r.totalOrdem, 0);
  const totalAcabCx = acabRows.reduce((acc, r) => acc + r.totalOrdem, 0);
  const totalSemiDz = semiRows.reduce((acc, r) => acc + r.totalDzs, 0);
  const totalAcabDz = acabRows.reduce((acc, r) => acc + r.totalDzs, 0);
  const realSemiDz = 0;
  const realAcabDz = 0;

  document.getElementById('kpiSemiPl').textContent = `${formatQty(totalSemiPl, 0)} pl`;
  document.getElementById('kpiSemiPlSub').textContent = `${semiRows.length} itens Semi-Acabado`;

  document.getElementById('kpiAcabCx').textContent = `${formatQty(totalAcabCx, 0)} cx`;
  document.getElementById('kpiAcabCxSub').textContent = `${acabRows.length} itens Acabado`;

  document.getElementById('kpiSemiDz').textContent = `${formatQty(totalSemiDz, 0)} dz`;
  document.getElementById('kpiAcabDz').textContent = `${formatQty(totalAcabDz, 0)} dz`;

  document.getElementById('kpiRealSemiDz').textContent = `${formatQty(realSemiDz, 0)} dz`;
  document.getElementById('kpiRealAcabDz').textContent = `${formatQty(realAcabDz, 0)} dz`;

  document.getElementById('cntTodas').textContent = rawRows.length;
  document.getElementById('cntAcab').textContent = acabRows.length;
  document.getElementById('cntSemi').textContent = semiRows.length;
  document.getElementById('cntForaProg').textContent = foraProgRows.length;
}

function getCombinedSearchTerms() {
  const q1 = normalizeKey(searchInput.value);
  const q2 = quickOrderInput ? normalizeKey(quickOrderInput.value) : '';
  const combined = [q1, q2].filter(Boolean).join(',');
  return combined.split(/[,;]+/).map(t => t.trim()).filter(Boolean);
}

function getFilteredRows() {
  const terms = getCombinedSearchTerms();
  const localFilter = document.getElementById('filterLocal').value;
  const classFilter = document.getElementById('filterClass').value;
  const tipoFilter = document.getElementById('filterTipo').value;
  const dateFilter = document.getElementById('filterDataDia') ? document.getElementById('filterDataDia').value : 'TODAS';

  return rawRows.filter(r => {
    if (currentTab === 'acab' && r.classe !== 'ACAB') return false;
    if (currentTab === 'semi' && r.classe !== 'SEMI') return false;
    if (currentTab === 'fora_prog' && !r.foraDoProgramado) return false;

    if (localFilter !== 'TODOS' && r.local !== localFilter) return false;
    if (classFilter !== 'TODOS' && r.classe !== classFilter) return false;
    if (tipoFilter !== 'TODOS' && r.tipo !== tipoFilter) return false;
    if (!rowCoversDate(r, dateFilter)) return false;

    if (terms.length > 0) {
      const hay = normalizeKey(`${r.local} ${r.maq} ${r.art} ${r.ordem} ${r.sku} ${r.descricao} ${r.classe} ${r.tipo}`);
      const matched = terms.some(term => hay.includes(term));
      if (!matched) return false;
    }
    return true;
  });
}

function renderTimelineSummary(filtered) {
  const card = document.getElementById('orderTimelineCard');
  const titleEl = document.getElementById('timelineTitle');
  const statsEl = document.getElementById('timelineStats');
  const chipsEl = document.getElementById('timelineChips');

  const terms = getCombinedSearchTerms();
  const dateFilter = document.getElementById('filterDataDia') ? document.getElementById('filterDataDia').value : 'TODAS';

  if ((terms.length === 0 && dateFilter === 'TODAS') || filtered.length === 0) {
    card.classList.remove('visible');
    return;
  }

  const somaPeriodoPecFiltro = filtered.reduce((s, r) => s + getRowPeriodoInfo(r).somaPeriodoPec, 0);
  const somaMesCxPlFiltro = filtered.reduce((s, r) => s + r.totalOrdem, 0);
  const somaDzFiltro = filtered.reduce((s, r) => s + r.totalDzs, 0);

  const byDate = new Map();
  filtered.forEach(r => {
    Object.entries(r.dailyMap || {}).forEach(([iso, qtd]) => {
      if (dateFilter !== 'TODAS' && iso !== dateFilter) return;
      byDate.set(iso, (byDate.get(iso) || 0) + qtd);
    });
  });

  const diasOrdenados = Array.from(byDate.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  const intervaloTexto = dateFilter !== 'TODAS'
    ? `Data ${formatDateBR(dateFilter)}`
    : diasOrdenados.length > 0
      ? `${formatDateBR(diasOrdenados[0][0])} a ${formatDateBR(diasOrdenados[diasOrdenados.length - 1][0])}`
      : 'Período inteiro';

  const rotuloFiltro = terms.length > 0 ? `"${terms.join(', ')}"` : intervaloTexto;
  titleEl.textContent = `📅 Programação Período (pec) (${intervaloTexto}) — ${rotuloFiltro} (${filtered.length} itens)`;
  statsEl.textContent = `Prog. Período (pec): ${formatQty(somaPeriodoPecFiltro, 0)} • Total Ordem (CX/PL): ${formatQty(somaMesCxPlFiltro, 0)} • Dúzias: ${formatQty(somaDzFiltro, 0)} dz`;

  if (diasOrdenados.length === 0) {
    chipsEl.innerHTML = `<span style="font-size:0.78rem; color:var(--text-muted);">Sem quantidades diárias lançadas para este filtro.</span>`;
  } else {
    chipsEl.innerHTML = diasOrdenados.map(([iso, qtd]) => `
      <div class="timeline-chip">
        <div class="timeline-chip-date">${formatDateBR(iso)}</div>
        <div class="timeline-chip-qty">${formatQty(qtd, 0)}</div>
      </div>
    `).join('');
  }

  card.classList.add('visible');
}

function renderTable() {
  const tbody = document.getElementById('tableBody');
  const filtered = getFilteredRows();

  renderTimelineSummary(filtered);

  const counterEl = document.getElementById('searchCounter');
  if (rawRows.length > 0) {
    const somaProgPeriodoPec = filtered.reduce((acc, r) => acc + getRowPeriodoInfo(r).somaPeriodoPec, 0);
    const somaProgMesCxPl = filtered.reduce((acc, r) => acc + r.totalOrdem, 0);
    counterEl.innerHTML = `
      <span>${filtered.length} itens</span>
      <span class="periodo-pill">Prog. Período (pec): ${formatQty(somaProgPeriodoPec, 0)}</span>
      <span>• Total Ordem (CX/PL): <strong>${formatQty(somaProgMesCxPl, 0)}</strong></span>
    `;
  } else {
    counterEl.textContent = '';
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="14" class="empty-state">Nenhum item encontrado com os filtros atuais.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(r => {
    const periodoInfo = getRowPeriodoInfo(r);
    const progPeriodoPec = periodoInfo.somaPeriodoPec;

    const localBadge = normalizeKey(r.local).includes('forno')
      ? `<span class="pill pill-local-forno">${escapeHtml(r.local)}</span>`
      : `<span class="pill pill-local-fria">${escapeHtml(r.local || '—')}</span>`;

    const classeBadge = r.classe === 'SEMI'
      ? `<span class="pill pill-semi">SEMI</span>`
      : `<span class="pill pill-acab">ACAB</span>`;

    const tipoBadge = r.tipo
      ? `<span class="pill pill-tipo">${escapeHtml(r.tipo)}</span>`
      : `—`;

    const barColor = r.pctOrdem >= 100 ? 'var(--success)' : 'var(--accent)';

    return `
      <tr>
        <td>${localBadge}</td>
        <td class="mono" style="font-weight:700;">${escapeHtml(r.maq || '—')}</td>
        <td class="mono">${escapeHtml(r.art || '—')}</td>
        <td><span class="date-badge">${formatDateBR(r.inicioIso)}</span></td>
        <td><span class="date-badge">${formatDateBR(r.fimIso)}</span></td>
        <td class="mono">${escapeHtml(r.ordem || '—')}</td>
        <td>
          <div style="font-weight:700; color:var(--text-main);">${escapeHtml(r.sku)}</div>
          <div style="font-size:0.75rem; color:var(--text-muted);">${escapeHtml(r.descricao)}</div>
        </td>
        <td>${classeBadge}</td>
        <td>${tipoBadge}</td>
        <td class="mono" style="color:${progPeriodoPec > 0 ? 'var(--accent)' : 'var(--text-muted)'}; font-weight:${progPeriodoPec > 0 ? '800' : '500'};" title="Período: ${escapeHtml(periodoInfo.labelPeriodo)}">
          ${progPeriodoPec > 0 ? formatQty(progPeriodoPec, 0) : '—'}
        </td>
        <td class="mono" style="font-weight:800;">${formatQty(r.totalOrdem, 0)}</td>
        <td class="mono" style="color:var(--info);">${formatQty(r.realSap, 0)}</td>
        <td class="mono" style="color:var(--warning);">${formatQty(r.pendente, 0)}</td>
        <td>
          <div class="mono" style="font-size:0.76rem;">${r.pctOrdem}%</div>
          <div class="progress-bar"><div class="progress-fill" style="width:${r.pctOrdem}%; background:${barColor};"></div></div>
        </td>
      </tr>
    `;
  }).join('');
}

function exportarExcel(tipo) {
  if (rawRows.length === 0) {
    return alert('Importe a planilha antes de exportar.');
  }

  let lista = rawRows;
  let nomeAba = 'Programacao_Fornos_Todas';

  if (tipo === 'acab') {
    lista = rawRows.filter(r => r.classe === 'ACAB');
    nomeAba = 'Acabados_ACAB';
  } else if (tipo === 'semi') {
    lista = rawRows.filter(r => r.classe === 'SEMI');
    nomeAba = 'Semi_Acabados_SEMI';
  }

  const rows = lista.map(r => {
    const pInfo = getRowPeriodoInfo(r);
    return {
      'Local': r.local,
      'MAQ': r.maq,
      'ART': r.art,
      'Início Data': formatDateBR(r.inicioIso),
      'Fim Data': formatDateBR(r.fimIso),
      'Ordem': r.ordem || '-',
      'SKU': r.sku,
      'Descrição': r.descricao,
      'Classe': r.classe,
      'Tipo': r.tipo,
      'Prog. Período (pec)': Number(pInfo.somaPeriodoPec.toFixed(2)),
      'Total Ordem (CX/PL)': Number(r.totalOrdem.toFixed(2)),
      'Total Dúzias (dz)': Number(r.totalDzs.toFixed(2)),
      'Real. SAP': r.realSap,
      'Pendente': Number(r.pendente.toFixed(2)),
      '% Ordem': `${r.pctOrdem}%`
    };
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, nomeAba);

  const dataArquivo = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `Controle_Producao_Escolha_${nomeAba}_${dataArquivo}.xlsx`);
}

initCloudSync();