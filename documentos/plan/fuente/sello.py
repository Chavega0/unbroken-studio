# Numera las páginas del PDF, sin tocar la portada
import sys, io
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
src, dst = sys.argv[1:3]
w = PdfWriter(clone_from=PdfReader(src)); n = len(w.pages)
buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=(612, 792))
for k in range(1, n + 1):
    if k > 1:
        c.setFillGray(.6); c.setFont('Helvetica', 7.5)
        c.drawString(32.4, 19, 'Unbroken Studio · Plan de marketing 2027'); c.drawRightString(612 - 32.4, 19, f'{k} de {n}')
    c.showPage()
c.save(); s = PdfReader(buf)
for p, q in zip(w.pages, s.pages): p.merge_page(q)
w.add_metadata({'/Title': 'Unbroken Studio · Plan de marketing 2027', '/Author': 'Unbroken Studio', '/Subject': 'Plan de marketing para la apertura en División del Norte, Coyoacán'})
w.compress_identical_objects(); w.pdf_header = '%PDF-1.7'; w.write(dst); print(dst, n, 'páginas')
