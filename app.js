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

// Hash compatível com qualquer ambiente (file://, http:// e https://) para "pcp1502"
function hashSimples(texto) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0, ch; i < texto.length; i++) {
    ch = texto.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

const SENHA_HASH_COMPAT = hashSimples("pcp1502");

let rawRows = [];
let currentTab = 'todas';

function setPasso(msg, statusTexto = null) {
  const meta = document.getElementById('planoCloudMeta');
  if (meta) meta.textContent = msg;
  const st = document.getElementById('planoStatus');
  if (st && statusTexto) st.textContent = statusTexto;
}

// =========================================================================
// 1. SENHA SEM BLOQUEIO DE CRYPTO.SUBTLE
// =========================================================================
function verificarSenhaImportacao() {
  if (sessionStorage.getItem("pcp_import_unlocked") === "1") {
    return true;
  }
  const digitada = prompt("🔒 Área restrita do PCP.\nDigite a senha para importar ou atualizar planilhas:");
  if (digitada === null) {
    setPasso("Importação cancelada pelo usuário.", "Selecionar");
    return false;
  }
  if (hashSimples(digitada.trim()) === SENHA_HASH_COMPAT) {
    sessionStorage.setItem("pcp_import_unlocked", "1");
    return true;
  }
  alert("❌ Senha incorreta! Importação bloqueada.");
  setPasso("Senha incorreta.", "Selecionar");
  return false;
}

function abrirSeletor(inputId) {
  setPasso("Passo 1: Clique recebido no card...", "Aguardando");
  if (!verificarSenhaImportacao()) return;
  setPasso("Passo 2: Senha validada. Abrindo seletor de arquivo...", "Selecionar");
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
      setPasso("Passo 1: Arquivo solto no card...", "Lendo...");
      if (!verificarSenhaImportacao()) return;
      handlerFn(e.dataTransfer.files[0]);
    }
  });
}

setupDragAndDrop('cardPlano', processarArquivoPlano);

document.getElementById('inputPlano').addEventListener('change', (e) => {
  if (e.target.files && e.target.files[0]) {
    const arq = e.target.files[0];
    e.target.value = '';
    setPasso(`Passo 3: Arquivo selecionado (${arq.name}, ${(arq.size / 1024).toFixed(0)} KB)...`, "Lendo...");
    processarArquivoPlano(arq);
  }
});

// =========================================================================
// 2. CONTROLES DE INTERFACE E FILTROS
// =========================================================================
const refDateInput = document.getElementById('refDateInput');
const hojeLocal = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];
refDateInput.value = hojeLocal;
refDateInput.addEventListener('change', renderTable);

const searchInput = document.getElementById('searchInput');
const btnClearSearch = document.getElementById('btnClearSearch');
const quickOrderInput = document.getElementById('quickOrderInput');
const btnClearQuickOrder = document.getElementById('btnClearQuickOrder');

searchInput.addEventListener('input', () => {
  btnClearSearch.style.display = searchInput.value.trim() ? 'inline-block' : 'none';
  renderTable();
});

if (quickOrderInput) {
  quickOrderInput.addEventListener('input', () => {
    btnClearQuickOrder.style.display = quickOrderInput.value.trim() ? 'inline-block' : 'none';
    renderTable();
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
// 3. FUNÇÕES AUXILIARES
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
// 4. LEITURA DO ARQUIVO
// =========================================================================
function processarArquivoPlano(file) {
  if (typeof XLSX === 'undefined') {
    alert('Biblioteca SheetJS (XLSX) não encontrada.');
    setPasso("Erro: SheetJS não carregou.", "Erro");
    return;
  }

  setPasso("Passo 4: Lendo bytes do arquivo...", "Lendo...");
  const reader = new FileReader();

  reader.onerror = () => {
    setPasso("Erro ao ler o arquivo no navegador.", "Erro");
  };

  reader.onload = (evt) => {
    setPasso("Passo 5: Extraindo aba Programação fornos...", "Lendo...");
    setTimeout(() => {
      try {
        const buffer = evt.target.result;
        const metaWb = XLSX.read(buffer, { type: 'array', bookSheets: true });
        const sheetNames = metaWb.SheetNames || [];
        const sheetName = sheetNames.find(n => normalizeKey(n).includes('programacao fornos'))
          || sheetNames.find(n => normalizeKey(n).includes('forno'))
          || sheetNames[0];

        setPasso(`Passo 6: Carregando guia "${sheetName}"...`, "Lendo...");
        const wb = XLSX.read(buffer, { type: 'array', sheets: [sheetName] });
        const ws = wb.Sheets[sheetName];
        const matrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

        setPasso(`Passo 7: Mapeando ${matrix.length} linhas...`, "Lendo...");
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
          status: headers.findIndex(h => h === 'status'),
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
          pcsCx: headers.findIndex(h => h.includes('pcs/cx') || h.includes('pc um')),
          qtdPec: headers.findIndex(h => h.includes('qtd pec')),
          totalCxPl: headers.findIndex(h => h.includes('total programado cx') || h.includes('total programado cx/pl')),
          totalDzs: headers.findIndex(h => h.includes('total programado dz')),
          pendenteCxPl: headers.findIndex(h => h.includes('pendente cx')),
          pendenteDzs: headers.findIndex(h => h.includes('pendente dz')),
          obs: headers.findIndex(h => h === 'obs')
        };

        const dayCols = [];
        for (let c = 0; c < rawHeaders.length; c++) {
          const iso = parseExcelDate(rawHeaders[c]);
          if (iso && c !== col.inicio && c !== col.fim) {
            dayCols.push({ colIdx: c, dataIso: iso });
          }
        }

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
          const ordem = String(r[col.ordem] || '').trim();
          const classe = String(r[col.classe] || '').trim().toUpperCase();
          const tipo = String(r[col.tipo] || '').trim().toUpperCase();
          const pcsCx = col.pcsCx >= 0 ? parseNumber(r[col.pcsCx]) : 0;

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
          const saldo = Math.max(0, totalOrdem - realSap);
          const pctOrdem = totalOrdem > 0 ? Math.min(100, Math.round((realSap / totalOrdem) * 100)) : 0;

          parsedRows.push({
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
            pcsCx,
            totalOrdem,
            totalDzs,
            realSap,
            pendente,
            saldo,
            pctOrdem,
            obs,
            dailyMap
          });
        }

        rawRows = parsedRows;

        if (dayCols.length > 0 && !dayCols.some(d => d.dataIso === refDateInput.value)) {
          refDateInput.value = dayCols[0].dataIso;
        }

        document.getElementById('cardPlano').classList.add('loaded');
        document.getElementById('planoFileName').textContent = `${file.name} • Guia "${sheetName}" (${rawRows.length} itens)`;
        document.getElementById('planoStatus').textContent = 'Carregado ✓';

        popularFiltrosDinamicos();
        updateKpisAndCounts();
        renderTable();
        setPasso(`Carregado com sucesso (${rawRows.length} itens). Enviando à nuvem...`, 'Carregado ✓');
        savePlanoToCloud(file.name, sheetName, parsedRows);
      } catch (err) {
        console.error(err);
        alert('Erro ao ler a planilha: ' + err.message);
        setPasso("Erro ao processar: " + err.message, "Erro");
      }
    }, 50);
  };

  reader.readAsArrayBuffer(file);
}

// =========================================================================
// 5. FIREBASE FIRESTORE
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
    firebase.initializeApp(firebaseConfig);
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
        rawRows = allRows;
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
// 6. CARDS, FILTROS E TABELA
// =========================================================================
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
}

function updateKpisAndCounts() {
  const semiRows = rawRows.filter(r => r.classe === 'SEMI');
  const acabRows = rawRows.filter(r => r.classe === 'ACAB');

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
  document.getElementById('cntComProg').textContent = rawRows.filter(r => r.totalOrdem > 0).length;
  document.getElementById('cntSemProg').textContent = rawRows.filter(r => r.totalOrdem <= 0).length;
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

  return rawRows.filter(r => {
    if (currentTab === 'acab' && r.classe !== 'ACAB') return false;
    if (currentTab === 'semi' && r.classe !== 'SEMI') return false;
    if (currentTab === 'com_prog' && r.totalOrdem <= 0) return false;
    if (currentTab === 'sem_prog' && r.totalOrdem > 0) return false;

    if (localFilter !== 'TODOS' && r.local !== localFilter) return false;
    if (classFilter !== 'TODOS' && r.classe !== classFilter) return false;
    if (tipoFilter !== 'TODOS' && r.tipo !== tipoFilter) return false;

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
  if (terms.length === 0 || filtered.length === 0) {
    card.classList.remove('visible');
    return;
  }

  const refDate = refDateInput.value;
  const totalOrdemSum = filtered.reduce((s, r) => s + r.totalOrdem, 0);
  const totalDzSum = filtered.reduce((s, r) => s + r.totalDzs, 0);

  const byDate = new Map();
  filtered.forEach(r => {
    Object.entries(r.dailyMap || {}).forEach(([iso, qtd]) => {
      byDate.set(iso, (byDate.get(iso) || 0) + qtd);
    });
  });

  const diasOrdenados = Array.from(byDate.entries()).sort((a, b) => a[0].localeCompare(b[0]));

  titleEl.textContent = `📅 Programação Diária — Busca: "${terms.join(', ')}" (${filtered.length} itens)`;
  statsEl.textContent = `Total Ordem: ${formatQty(totalOrdemSum, 0)} cx/pl • Total Dúzias: ${formatQty(totalDzSum, 0)} dz`;

  if (diasOrdenados.length === 0) {
    chipsEl.innerHTML = `<span style="font-size:0.78rem; color:var(--text-muted);">Sem quantidades diárias lançadas para este filtro.</span>`;
  } else {
    chipsEl.innerHTML = diasOrdenados.map(([iso, qtd]) => {
      const cls = iso < refDate ? 'past' : iso === refDate ? 'today' : 'future';
      return `
        <div class="timeline-chip ${cls}">
          <div class="timeline-chip-date">${formatDateBR(iso)} ${iso === refDate ? '(Data Base)' : ''}</div>
          <div class="timeline-chip-qty">${formatQty(qtd, 0)} pçs</div>
        </div>
      `;
    }).join('');
  }

  card.classList.add('visible');
}

function renderTable() {
  const tbody = document.getElementById('tableBody');
  const filtered = getFilteredRows();
  const refDate = refDateInput.value;

  renderTimelineSummary(filtered);

  const counterEl = document.getElementById('searchCounter');
  if (rawRows.length > 0) {
    const somaProgDia = filtered.reduce((acc, r) => acc + ((r.dailyMap && r.dailyMap[refDate]) || 0), 0);
    const somaTotalOrdem = filtered.reduce((acc, r) => acc + r.totalOrdem, 0);
    counterEl.textContent = `${filtered.length} itens • Prog. Dia (${formatDateBR(refDate)}): ${formatQty(somaProgDia, 0)} • Total Ordem: ${formatQty(somaTotalOrdem, 0)}`;
  } else {
    counterEl.textContent = '';
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="15" class="empty-state">Nenhum item encontrado com os filtros atuais.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(r => {
    const progDia = (r.dailyMap && r.dailyMap[refDate]) ? r.dailyMap[refDate] : 0;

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
        <td class="mono" style="color:${progDia > 0 ? 'var(--accent)' : 'var(--text-muted)'}; font-weight:${progDia > 0 ? '800' : '500'};">
          ${progDia > 0 ? formatQty(progDia, 0) : '—'}
        </td>
        <td class="mono" style="font-weight:800;">${formatQty(r.totalOrdem, 0)}</td>
        <td class="mono" style="color:var(--info);">${formatQty(r.realSap, 0)}</td>
        <td class="mono" style="color:var(--warning);">${formatQty(r.pendente, 0)}</td>
        <td class="mono" style="color:${r.saldo > 0 ? 'var(--danger)' : 'var(--success)'};">${formatQty(r.saldo, 0)}</td>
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

  const refDate = refDateInput.value;

  const rows = lista.map(r => ({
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
    [`Prog. Dia (${formatDateBR(refDate)})`]: (r.dailyMap && r.dailyMap[refDate]) || 0,
    'Total Ordem': Number(r.totalOrdem.toFixed(2)),
    'Total Dúzias': Number(r.totalDzs.toFixed(2)),
    'Real. SAP': r.realSap,
    'Pendente': Number(r.pendente.toFixed(2)),
    'Saldo': Number(r.saldo.toFixed(2)),
    '% Ordem': `${r.pctOrdem}%`
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, nomeAba);

  const dataArquivo = refDate || new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `Controle_Producao_Escolha_${nomeAba}_${dataArquivo}.xlsx`);
}

initCloudSync();