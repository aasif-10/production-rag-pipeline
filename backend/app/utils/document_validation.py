import zipfile
from io import BytesIO
from pathlib import Path
from typing import NamedTuple

from docx import Document as DocxDocument
from fastapi import HTTPException, UploadFile
from pypdf import PdfReader

MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024

ALLOWED_MIME_TYPES = {
    ".pdf": "application/pdf",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}


class ValidatedDocument(NamedTuple):
    filename: str
    extension: str
    content: bytes
    content_type: str


def _validate_filename(raw_filename: str | None) -> tuple[str, str]:
    """Sanitize uploaded filename and verify its extension is supported."""
    if not raw_filename or "\x00" in raw_filename:
        raise HTTPException(status_code=400, detail="Invalid or missing filename.")

    filename = Path(raw_filename).name.strip()
    if not filename or filename in {".", ".."}:
        raise HTTPException(status_code=400, detail="Invalid or missing filename.")

    extension = Path(filename).suffix.lower()
    if extension not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Only PDF and DOCX files are allowed.",
        )

    return filename, extension


def _validate_pdf(content: bytes) -> None:
    """Verify PDF magic bytes, encryption state, and extractable text."""
    if not content.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="File content does not match a valid PDF document.",
        )

    try:
        reader = PdfReader(BytesIO(content))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid or corrupted PDF file.")

    if reader.is_encrypted:
        raise HTTPException(
            status_code=400,
            detail="Encrypted or password-protected PDFs are not supported.",
        )

    if not any((page.extract_text() or "").strip() for page in reader.pages):
        raise HTTPException(
            status_code=400,
            detail="No readable text found in PDF. Scanned/image-only PDFs are not supported.",
        )


def _validate_docx(content: bytes) -> None:
    """Verify DOCX ZIP structure and extractable paragraph text."""
    try:
        with zipfile.ZipFile(BytesIO(content)) as archive:
            if "word/document.xml" not in archive.namelist():
                raise HTTPException(
                    status_code=400,
                    detail="File content does not match a valid DOCX document.",
                )
        docx_doc = DocxDocument(BytesIO(content))
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid or corrupted DOCX file.")

    if not any(p.text.strip() for p in docx_doc.paragraphs):
        raise HTTPException(
            status_code=400,
            detail="No readable text found in DOCX file.",
        )


_VALIDATORS = {
    ".pdf": _validate_pdf,
    ".docx": _validate_docx,
}


def validate_upload_document(file: UploadFile) -> ValidatedDocument:
    """
    Validate an uploaded PDF or DOCX file before storage and indexing.

    :param file: Incoming FastAPI UploadFile object.
    :return: ValidatedDocument containing sanitized metadata and raw bytes.
    """
    filename, extension = _validate_filename(file.filename)

    content = file.file.read(MAX_FILE_SIZE_BYTES + 1)
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail="File size exceeds the 10 MB limit.",
        )

    _VALIDATORS[extension](content)

    return ValidatedDocument(
        filename=filename,
        extension=extension,
        content=content,
        content_type=ALLOWED_MIME_TYPES[extension],
    )
