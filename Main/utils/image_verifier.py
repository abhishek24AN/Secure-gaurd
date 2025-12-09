from PIL import Image
import imagehash
import exifread


def verify_image(fp) -> dict:
    img = Image.open(fp)
    ph = str(imagehash.phash(img))

    # try EXIF
    fp.seek(0)
    tags = exifread.process_file(fp, details=False)

    return {
        'phash': ph,
        'exif': {k: str(v) for k, v in tags.items()}
    }
