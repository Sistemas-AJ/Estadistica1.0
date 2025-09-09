
# ...existing code...

from flask import Flask, jsonify, render_template, request
from flask_cors import CORS
import pandas as pd
import os
from collections import Counter
from werkzeug.utils import secure_filename
import traceback
import tempfile
import base64
from visualizer import plot_correlation_matrix, plot_scatter
from report import export_pdf

app = Flask(__name__, template_folder='../templates', static_folder='../static')
CORS(app)

# Endpoint para gráficos
@app.route('/api/visualizacion', methods=['POST'])
def visualizacion():
    data = request.json.get('data')
    if not data:
        return jsonify({'error': 'No hay datos'}), 400
    df = pd.DataFrame(data)
    img_corr = plot_correlation_matrix(df.select_dtypes(include='number'))
    num_cols = df.select_dtypes(include='number').columns
    img_scatter = None
    if len(num_cols) >= 2:
        img_scatter = plot_scatter(df, num_cols[0], num_cols[1])
    return jsonify({'correlacion': img_corr, 'scatter': img_scatter})

# Endpoint para exportar PDF
@app.route('/api/exportar_pdf', methods=['POST'])
def exportar_pdf_api():
    resultados = request.json.get('resultados', '')
    imagenes = request.json.get('imagenes', [])
    temp_dir = tempfile.gettempdir()
    img_paths = []
    for idx, img_b64 in enumerate(imagenes):
        img_path = os.path.join(temp_dir, f'img_{idx}.png')
        with open(img_path, 'wb') as f:
            f.write(base64.b64decode(img_b64))
        img_paths.append(img_path)
    output_path = os.path.join(temp_dir, 'informe.pdf')
    export_pdf(resultados, img_paths, output_path)
    with open(output_path, 'rb') as f:
        pdf_b64 = base64.b64encode(f.read()).decode('utf-8')
    return jsonify({'pdf': pdf_b64})

from flask import Flask, jsonify, render_template, request
from flask_cors import CORS
import pandas as pd
import os
from collections import Counter
from werkzeug.utils import secure_filename
import traceback

app = Flask(__name__, template_folder='../templates', static_folder='../static')
CORS(app)

# Rutas principales
@app.route('/api/upload', methods=['POST'])
def upload():
    if 'file' not in request.files:
        return jsonify({'error': 'No se envió archivo'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'Archivo vacío'}), 400
    filename = secure_filename(file.filename)
    save_path = os.path.join(os.path.dirname(__file__), 'uploads', filename)
    file.save(save_path)
    try:
        df = pd.read_csv(save_path)
        from utils import detectar_tipo_variables
        tipos = detectar_tipo_variables(df)
        # Selecciona la última columna como dependiente por defecto
        target = df.columns[-1]
        from model_engine import auto_model
        modelo = auto_model(df, target)
        # Tabla de frecuencias para la variable dependiente
        conteo = df[target].value_counts().reset_index()
        conteo.columns = ['Valor', 'Frecuencia']
        conteo['Frecuencia Relativa'] = conteo['Frecuencia'] / conteo['Frecuencia'].sum()
        conteo['Porcentaje'] = (conteo['Frecuencia Relativa'] * 100).round(2).astype(str) + '%'
        freq = conteo.to_dict(orient='records')
        return jsonify({'data': df.to_dict(orient='records'), 'freq': freq, 'modelo': modelo})
    except Exception as e:
        return jsonify({'error': 'Error procesando el archivo: ' + str(e) + '\n' + traceback.format_exc()}), 500

from flask import Flask, jsonify, render_template, request
from flask_cors import CORS
import pandas as pd
import os
from collections import Counter

app = Flask(__name__, template_folder='../templates', static_folder='../static')
CORS(app)
@app.route('/api/frecuencia', methods=['POST'])
def frecuencia():
    data = request.json.get('datos', [])
    # Si es una lista de diccionarios (varias columnas)
    if isinstance(data, list) and len(data) > 0 and isinstance(data[0], dict):
        # Detectar si hay exactamente dos columnas
        cols = list(data[0].keys())
        if len(cols) != 2:
            return jsonify({'error': 'Se requieren exactamente dos variables para tabla cruzada'}), 400
        df = pd.DataFrame(data)
        cruzada = pd.crosstab(df[cols[0]], df[cols[1]])
        cruzada.reset_index(inplace=True)
        tabla = cruzada.to_dict(orient='records')
        return jsonify({'tabla': tabla, 'headers': [str(c) for c in cruzada.columns]})
    # Si es una lista de números (una variable)
    elif isinstance(data, list) and all(isinstance(x, (int, float)) for x in data):
        conteo = Counter(data)
        total = len(data)
        valores_ordenados = sorted(conteo.keys())
        tabla = []
        fa_acumulada = 0
        for valor in valores_ordenados:
            fa = conteo[valor]
            fa_acumulada += fa
            fr = round(fa / total, 4)
            tabla.append({
                'Notas': valor,
                'Frecuencia absoluta': fa,
                'Frecuencia absoluta acumulada': fa_acumulada,
                'Frecuencia relativa': fr
            })
        return jsonify({'tabla': tabla})
    else:
        return jsonify({'error': 'Datos inválidos'}), 400


# Rutas principales
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/data', methods=['GET'])
def get_data():
    data_path = os.path.join(os.path.dirname(__file__), 'sample_data.csv')
    if os.path.exists(data_path):
        df = pd.read_csv(data_path)
        return jsonify(df.to_dict(orient='records'))
    else:
        # Devuelve datos de ejemplo si no existe el archivo
        example = [
            {"Nombre": "Ana", "Edad": 23, "Nota": 8.5},
            {"Nombre": "Luis", "Edad": 21, "Nota": 7.8},
            {"Nombre": "Marta", "Edad": 22, "Nota": 9.1},
            {"Nombre": "Pedro", "Edad": 24, "Nota": 6.9},
            {"Nombre": "Lucía", "Edad": 23, "Nota": 8.2}
        ]
        return jsonify(example)

if __name__ == '__main__':
    import sys
    port = 5000
    if len(sys.argv) > 1:
        try:
            port = int(sys.argv[1])
        except Exception:
            pass
    app.run(debug=True, host='127.0.0.1', port=port)
