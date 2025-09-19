import uuid, os

UPLOAD_DIR = "static/images"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def save_image(file) -> str:
    ext = os.path.splitext(file.filename)[1]
    filename = f"{uuid.uuid4().hex}{ext}"
    path = os.path.join(UPLOAD_DIR, filename)
    contents = file.file.read()
    with open(path, "wb") as f:
        f.write(contents)
    return f"/static/images/{filename}"
