from PyPDF2 import PdfReader


def analyze_pdf(file_stream) -> dict:
    reader = PdfReader(file_stream)
    meta = reader.metadata
    links = []

    for p in reader.pages:
        try:
            if '/Annots' in p:
                for a in p['/Annots']:
                    # crude extraction
                    obj = a.get_object()
                    if '/A' in obj:
                        uri = obj['/A'].get('/URI')
                        if uri:
                            links.append(uri)
        except Exception:
            pass

    return {'metadata': dict(meta or {}), 'links': links}
