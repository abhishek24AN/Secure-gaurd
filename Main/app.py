from fastapi import FastAPI, UploadFile, File, Form
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from utils.spam_checker import analyze_email
from utils.url_checker import check_url
from utils.pdf_analyzer import analyze_pdf
from utils.image_verifier import verify_image


app = FastAPI(title='Secure-Guard API')

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get('/')
async def read_root():
    return FileResponse('static/index.html')


@app.post('/analyze/email')
async def analyze_email_route(raw: str = Form(...)):
    return analyze_email(raw)


@app.post('/check/url')
async def check_url_route(url: str = Form(...)):
    return check_url(url)


@app.post('/analyze/pdf')
async def analyze_pdf_route(file: UploadFile = File(...)):
    return analyze_pdf(file.file)


@app.post('/analyze/image')
async def analyze_image_route(file: UploadFile = File(...)):
    return verify_image(file.file)
