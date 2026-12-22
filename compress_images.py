"""Generate WebP display images without modifying the original photographs."""

import argparse
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageCms, ImageOps

ROOT = Path(__file__).resolve().parent
SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def prepare_image(image):
    """Apply camera orientation and convert embedded color profiles to sRGB."""
    profile = image.info.get("icc_profile")
    image = ImageOps.exif_transpose(image)
    if profile:
        image = ImageCms.profileToProfile(
            image.convert("RGB"),
            ImageCms.ImageCmsProfile(BytesIO(profile)),
            ImageCms.createProfile("sRGB"),
            outputMode="RGB",
        )
    return image.convert("RGB")


def compress_images(input_dir, output_dir, thumb_dir, quality=82):
    """Create display images (2400px longest edge) and 640px-wide previews."""
    input_dir, output_dir, thumb_dir = map(Path, (input_dir, output_dir, thumb_dir))
    if not input_dir.is_dir():
        raise ValueError(f"Input directory does not exist: {input_dir}")
    paths = sorted(p for p in input_dir.iterdir() if p.suffix.lower() in SUPPORTED_EXTENSIONS)
    if not paths:
        raise ValueError(f"No supported images found in {input_dir}")
    if len({p.stem.casefold() for p in paths}) != len(paths):
        raise ValueError("Source image names must have unique stems.")
    if len({p.resolve() for p in (input_dir, output_dir, thumb_dir)}) != 3:
        raise ValueError("Source, display, and thumbnail directories must be different.")
    output_dir.mkdir(parents=True, exist_ok=True)
    thumb_dir.mkdir(parents=True, exist_ok=True)
    original_bytes = output_bytes = 0
    for path in paths:
        with Image.open(path) as original:
            picture = prepare_image(original)
            display = picture.copy()
            display.thumbnail((2400, 2400), Image.Resampling.LANCZOS)
            thumbnail = picture.copy()
            if thumbnail.width > 640:
                thumbnail = thumbnail.resize(
                    (640, max(1, round(thumbnail.height * 640 / thumbnail.width))),
                    Image.Resampling.LANCZOS,
                )
            for image, folder, image_quality in (
                (display, output_dir, quality), (thumbnail, thumb_dir, 78)
            ):
                destination = folder / f"{path.stem}.webp"
                # Keep public derivatives free of camera and location metadata.
                image.info.clear()
                image.save(destination, format="WEBP", quality=image_quality, method=6)
                output_bytes += destination.stat().st_size
        original_bytes += path.stat().st_size
    print(f"Generated {len(paths)} display images and {len(paths)} thumbnails.")
    print(f"Originals: {original_bytes / 1024**2:.2f} MiB; WebP assets: {output_bytes / 1024**2:.2f} MiB")
    print(f"Size reduction: {(1 - output_bytes / original_bytes) * 100:.1f}%")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, required=True, help="Directory containing source photographs")
    parser.add_argument("--output", type=Path, default=ROOT / "images/works_compressed")
    parser.add_argument("--thumbnails", type=Path, default=ROOT / "images/works_thumbnails")
    parser.add_argument("--quality", type=int, choices=range(1, 101), default=82, metavar="1-100")
    args = parser.parse_args()
    compress_images(args.input, args.output, args.thumbnails, args.quality)


if __name__ == "__main__":
    main()
