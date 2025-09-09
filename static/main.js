// --- UI y lógica moderna con Handsontable y drag & drop ---
let hot = null;
let chart1Instance = null;
let chart2Instance = null;

document.addEventListener('DOMContentLoaded', () => {
  const btnManual = document.getElementById('btn-manual');
  const btnArchivo = document.getElementById('btn-archivo');
  const manualSection = document.getElementById('manual-section');
  const archivoSection = document.getElementById('archivo-section');
  const dropArea = document.getElementById('drop-area');
  const fileInput = document.getElementById('file-input');
  const enviarManual = document.getElementById('enviar-manual');
  const enviarArchivo = document.getElementById('enviar-archivo');
  const hotTableDiv = document.getElementById('hot-table');

  // Mostrar solo la sección correspondiente
  btnManual.addEventListener('click', () => {
    btnManual.classList.add('selected');
    btnArchivo.classList.remove('selected');
    manualSection.style.display = '';
    archivoSection.style.display = 'none';
    // Reinicializar Handsontable cada vez que se muestra la sección manual
    if (hot) {
      hot.destroy();
      hot = null;
    }
    setTimeout(() => {
      hot = new Handsontable(hotTableDiv, {
        data: [
          ['', '', ''],
          ['', '', '']
        ],
        rowHeaders: true,
        colHeaders: true,
        minRows: 5,
        minCols: 3,
        width: '100%',
        height: 250,
        stretchH: 'all',
        contextMenu: true,
        licenseKey: 'non-commercial-and-evaluation'
      });
    }, 10);
  });
  btnArchivo.addEventListener('click', () => {
    btnArchivo.classList.add('selected');
    btnManual.classList.remove('selected');
    manualSection.style.display = 'none';
    archivoSection.style.display = '';
    if (hot) {
      hot.destroy();
      hot = null;
    }
  });
  // Por defecto, ambos ocultos
  manualSection.style.display = 'none';
  archivoSection.style.display = 'none';

  // --- Envío de datos manuales (tabla editable) ---
  enviarManual.addEventListener('click', (e) => {
    e.preventDefault();
    if (!hot) {
      alert('La tabla no está lista. Haz clic en "Ingresar datos manualmente" para inicializarla.');
      return;
    }
    const data = hot.getData();
    const headers = data[0].map(h => (h || '').toString().trim());
    if (headers.length < 1 || headers.every(h => !h)) {
      alert('Debes ingresar al menos un nombre de columna en la primera fila.');
      return;
    }
    let rows = [];
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row.every(cell => cell === null || cell === '')) continue; // omitir filas vacías
      if (row.length !== headers.length) {
        alert(`La fila ${i+1} no coincide con la cantidad de columnas.`);
        return;
      }
      let obj = {};
      headers.forEach((h, idx) => obj[h] = row[idx]);
      rows.push(obj);
    }
    if (rows.length === 0) {
      alert('Debes ingresar al menos una fila de datos.');
      return;
    }
    renderTable(rows);
    renderCharts(rows);
    // Si es una o dos columnas numéricas, pedir frecuencias o tabla cruzada
    const numericCols = headers.filter(h => rows.every(r => !isNaN(Number(r[h]))));
    if (numericCols.length === 1) {
      fetch('/api/frecuencia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ datos: rows.map(r => Number(r[numericCols[0]])) })
      })
      .then(res => res.json())
      .then(result => {
        renderFreqTable(result.tabla);
        renderFreqChart(result.tabla);
      })
      .catch(() => alert('Error procesando los datos.'));
    } else if (numericCols.length === 2) {
      // Enviar ambas columnas como lista de diccionarios
      const datos = rows.map(r => ({ [numericCols[0]]: r[numericCols[0]], [numericCols[1]]: r[numericCols[1]] }));
      fetch('/api/frecuencia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ datos })
      })
      .then(res => res.json())
      .then(result => {
        renderFreqTable(result.tabla, result.headers);
        // No gráfico para tabla cruzada
      })
      .catch(() => alert('Error procesando los datos.'));
    }
  });

  // --- Drag & drop para archivos ---
  dropArea.addEventListener('click', () => fileInput.click());
  dropArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropArea.style.background = '#e3f0ff';
  });
  dropArea.addEventListener('dragleave', (e) => {
    e.preventDefault();
    dropArea.style.background = '#f8fafd';
  });
  dropArea.addEventListener('drop', (e) => {
    e.preventDefault();
    dropArea.style.background = '#f8fafd';
    if (e.dataTransfer.files.length) {
      fileInput.files = e.dataTransfer.files;
    }
  });

  // --- Envío de archivo ---
  enviarArchivo.addEventListener('click', (e) => {
    e.preventDefault();
    if (!fileInput.files.length) {
      alert('Selecciona un archivo Excel o CSV.');
      return;
    }
    const file = fileInput.files[0];
    const ext = file.name.split('.').pop().toLowerCase();
    if (!["csv", "xlsx", "xls"].includes(ext)) {
      alert('Solo se permiten archivos .csv, .xlsx o .xls');
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    fetch('/api/upload', {
      method: 'POST',
      body: formData
    })
    .then(res => res.json())
    .then(result => {
      if (result.error) {
        alert(result.error);
      } else {
        renderTable(result.data);
        renderCharts(result.data);
        if (result.freq) {
          renderFreqTable(result.freq);
          renderFreqChart(result.freq);
        }
        if (result.modelo) {
          renderModelResults(result.modelo);
        }
      }
    })
    .catch(() => alert('Error procesando el archivo.'));
  });
});

// --- Funciones de renderizado (igual que antes, pero con destrucción de gráficos previos) ---
function renderModelResults(modelo) {
  let div = document.getElementById('model-results');
  if (!div) {
    div = document.createElement('div');
    div.id = 'model-results';
    document.body.appendChild(div);
  }
  div.innerHTML = `<h3>Modelo: ${modelo.tipo}</h3><pre>${modelo.interpretacion}</pre>`;
}

function renderFreqTable(tabla, headers = null) {
  const headersRow = document.getElementById('freq-headers');
  const body = document.getElementById('freq-body');
  headersRow.innerHTML = '';
  body.innerHTML = '';
  if (!tabla || tabla.length === 0) return;
  // Si se pasa headers (tabla cruzada), usarlos
  const keys = headers && Array.isArray(headers) ? headers : Object.keys(tabla[0]);
  keys.forEach(key => {
    const th = document.createElement('th');
    th.textContent = key;
    headersRow.appendChild(th);
  });
  tabla.forEach(row => {
    const tr = document.createElement('tr');
    keys.forEach(key => {
      const td = document.createElement('td');
      td.textContent = row[key] !== undefined ? row[key] : '';
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
}

function renderFreqChart(tabla) {
  if (!tabla || tabla.length === 0) return;
  const labels = tabla.map(row => row.Valor);
  const freqs = tabla.map(row => row.Frecuencia);
  new Chart(document.getElementById('freq-chart'), {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Frecuencia',
        data: freqs,
        backgroundColor: 'rgba(255, 206, 86, 0.5)'
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } }
    }
  });
}

function renderTable(data) {
  const headersRow = document.getElementById('table-headers');
  const body = document.getElementById('table-body');
  headersRow.innerHTML = '';
  body.innerHTML = '';
  if (!data || data.length === 0) return;
  // Encabezados
  Object.keys(data[0]).forEach(key => {
    const th = document.createElement('th');
    th.textContent = key;
    headersRow.appendChild(th);
  });
  // Filas
  data.forEach(row => {
    const tr = document.createElement('tr');
    Object.values(row).forEach(val => {
      const td = document.createElement('td');
      td.textContent = val;
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
}

function renderCharts(data) {
  if (!data || data.length === 0) return;
  const keys = Object.keys(data[0]);
  if (keys.length < 2) return;
  const labels = data.map(row => row[keys[0]]);
  const values = data.map(row => {
    const v = row[keys[1]];
    return (typeof v === 'number') ? v : parseFloat(v.toString().replace(',', '.'));
  });
  if (values.some(v => isNaN(v))) return;
  if (chart1Instance) { chart1Instance.destroy(); }
  if (chart2Instance) { chart2Instance.destroy(); }
  chart1Instance = new Chart(document.getElementById('chart1'), {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: keys[1],
        data: values,
        backgroundColor: 'rgba(54, 162, 235, 0.5)'
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } }
    }
  });
  chart2Instance = new Chart(document.getElementById('chart2'), {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: keys[1],
        data: values,
        borderColor: 'rgba(255, 99, 132, 0.7)',
        fill: false
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } }
    }
  });
}