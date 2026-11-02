
import io

try:
    import pymupdf as fitz
except ImportError:
    import fitz
import pytesseract

from fastapi import UploadFile, HTTPException
from pypdf import PdfReader
from PIL import Image, ImageOps


# Windows Tesseract configuration
pytesseract.pytesseract.tesseract_cmd = (
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB
MAX_PDF_PAGES = 20

ALLOWED_TYPES = {
    "application/pdf",
    "image/jpeg",
    "image/png"
}



def extract_image_text(content: bytes) -> str:
    """Improve image quality before OCR extraction with adaptive fallback."""
    try:
        image = Image.open(io.BytesIO(content)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image file format.")

    # Bound image resolution for fast, responsive OCR (< 3s)
    max_dim = max(image.width, image.height)
    if max_dim > 1600:
        scale = 1600.0 / max_dim
        image = image.resize((int(image.width * scale), int(image.height * scale)), Image.Resampling.BILINEAR)
    elif max_dim < 700:
        image = image.resize((image.width * 2, image.height * 2), Image.Resampling.BILINEAR)

    # Convert to grayscale and improve contrast
    image = ImageOps.grayscale(image)
    image = ImageOps.autocontrast(image)

    extracted_text = ""
    try:
        # First attempt: adaptive grayscale with 8s timeout
        extracted_text = pytesseract.image_to_string(
            image,
            config="--oem 3 --psm 6",
            timeout=8
        )
    except Exception as e:
        print("Tesseract primary pass notice:", e)

    # Fallback to thresholding if first pass produced sparse text
    if len(extracted_text.strip()) < 20:
        try:
            binarized = image.point(
                lambda pixel: 255 if pixel > 160 else 0
            )
            fallback_text = pytesseract.image_to_string(
                binarized,
                config="--oem 3 --psm 6",
                timeout=5
            )
            if len(fallback_text.strip()) > len(extracted_text.strip()):
                extracted_text = fallback_text
        except Exception as e:
            print("Tesseract fallback pass notice:", e)

    return extracted_text



def extract_pdf_text(content: bytes) -> str:
    """Extract text from digital and scanned PDFs."""

    reader = PdfReader(io.BytesIO(content))

    if reader.is_encrypted:
        raise HTTPException(
            status_code=400,
            detail="Password-protected PDFs are not supported."
        )

    if len(reader.pages) > MAX_PDF_PAGES:
        raise HTTPException(
            status_code=400,
            detail="PDF cannot contain more than 20 pages."
        )

    # First try normal PDF text extraction
    document = fitz.open(stream=content, filetype="pdf")

    extracted_pages = []

    try:
        for page_number, page in enumerate(reader.pages):
            text = page.extract_text() or ""

            # Use OCR when the page has little or no readable text
            if len(text.strip()) < 20:
                pdf_page = document.load_page(page_number)

                pix = pdf_page.get_pixmap(
                    matrix=fitz.Matrix(2, 2),
                    alpha=False
                )

                image = Image.open(
                    io.BytesIO(pix.tobytes("png"))
                ).convert("RGB")

                text = pytesseract.image_to_string(
                    image,
                    config="--psm 6"
                )

            extracted_pages.append(text)

    finally:
        document.close()

    return "\n".join(extracted_pages)


async def extract_lab_report(file: UploadFile):

    # Validate file type
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, JPG and PNG files are supported."
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 10 MB."
        )

    try:
        if file.content_type == "application/pdf":
            extracted_text = extract_pdf_text(content)

        else:
            extracted_text = extract_image_text(content)

        if not extracted_text.strip():
            raise HTTPException(
                status_code=422,
                detail="No readable text found. Please upload a clearer report."
            )

        return {
            "filename": file.filename,
            "extracted_text": extracted_text,
            "characters": len(extracted_text)
        }

    except HTTPException:
        raise

    except Exception as error:
        print("LAB REPORT EXTRACTION ERROR:", type(error).__name__)

        raise HTTPException(
            status_code=400,
            detail="Could not read this report. Please check the file format."
        ) from error
