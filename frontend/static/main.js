document.addEventListener('DOMContentLoaded', () => {
  const uploadForm = document.getElementById('uploadForm');
  const fileInput = document.getElementById('fileInput');
  const uploadStatus = document.getElementById('uploadStatus');
  const analysisSection = document.getElementById('analysisSection');
  const dependentVar = document.getElementById('dependentVar');
  const independentVars = document.getElementById('independentVars');
  const analysisForm = document.getElementById('analysisForm');
  const resultsDiv = document.getElementById('results');
  const analysisType = document.getElementById('analysisType');

  let columns = [];

  uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const file = fileInput.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    uploadStatus.textContent = 'Subiendo archivo...';
    try {
      const res = await window.api.uploadFile(formData);
      columns = res.columns;
      dependentVar.innerHTML = '';
      independentVars.innerHTML = '';
      columns.forEach(col => {
        dependentVar.innerHTML += `<option value="${col}">${col}</option>`;
        independentVars.innerHTML += `<option value="${col}">${col}</option>`;
      });
      uploadStatus.textContent = 'Archivo cargado correctamente.';
      analysisSection.style.display = 'block';
    } catch (err) {
      uploadStatus.textContent = 'Error al subir el archivo.';
      analysisSection.style.display = 'none';
    }
  });

  analysisForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const dep = dependentVar.value;
    const indeps = Array.from(independentVars.selectedOptions).map(opt => opt.value);
    const type = analysisType.value;
    resultsDiv.innerHTML = 'Procesando análisis...';
    try {
      const res = await window.api.analyze({
        dependent: dep,
        independents: indeps,
        analysis_type: type
      });
      resultsDiv.innerHTML = res.html || 'Análisis completado.';
      if (res.plot_url) {
        resultsDiv.innerHTML += `<img src="data:image/png;base64,${res.plot_url}" style="max-width:100%;margin-top:1rem;" />`;
      }
    } catch (err) {
      resultsDiv.innerHTML = 'Error en el análisis.';
    }
  });
});
