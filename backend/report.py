from fpdf import FPDF
import base64
import os

def export_pdf(resultados, img_paths, output_path):
    pdf = FPDF()
    pdf.add_page()
    pdf.set_font('Arial', 'B', 16)
    pdf.cell(0, 10, 'Informe de Análisis Estadístico', ln=1, align='C')
    pdf.set_font('Arial', '', 12)
    pdf.ln(10)
    pdf.multi_cell(0, 10, resultados)
    for img_path in img_paths:
        if os.path.exists(img_path):
            pdf.image(img_path, w=170)
            pdf.ln(5)
    pdf.output(output_path)
    return output_path
