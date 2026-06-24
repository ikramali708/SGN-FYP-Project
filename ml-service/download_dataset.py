import random
import shutil
from pathlib import Path

VALID_EXTS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}


def collect_images(folder: Path):
    return [p for p in folder.iterdir() if p.is_file() and p.suffix.lower() in VALID_EXTS]


def copy_split(class_dir: Path, train_target: Path, val_target: Path, val_ratio: float, seed: int):
    images = collect_images(class_dir)
    if not images:
        return 0, 0

    random.Random(seed).shuffle(images)
    val_count = max(1, int(len(images) * val_ratio))
    val_images = images[:val_count]
    train_images = images[val_count:]
    if not train_images:
        train_images = val_images[:1]
        val_images = val_images[1:]

    train_target.mkdir(parents=True, exist_ok=True)
    val_target.mkdir(parents=True, exist_ok=True)

    for src in train_images:
        shutil.copy2(src, train_target / src.name)
    for src in val_images:
        shutil.copy2(src, val_target / src.name)
    return len(train_images), len(val_images)


def main():
    root = Path(__file__).resolve().parent
    source_root = root / "dataset" / "raw"
    target_root = root / "dataset"
    train_root = target_root / "train"
    val_root = target_root / "val"

    print("PlantVillage dataset preparation script")
    print("-" * 48)
    print("1) Install Kaggle CLI and configure API key:")
    print("   pip install kaggle")
    print("   Place kaggle.json in ~/.kaggle/ (Linux/macOS) or %USERPROFILE%/.kaggle/ (Windows)")
    print("2) Download dataset:")
    print("   kaggle datasets download -d vipoooool/new-plant-diseases-dataset")
    print("3) Extract archive and copy class folders into:")
    print(f"   {source_root}")
    print("   Expected structure: dataset/raw/<class_name>/*.jpg")
    print("")

    if not source_root.exists():
        print(f"Missing source folder: {source_root}")
        print("Create it and place extracted class folders there, then re-run this script.")
        return

    train_root.mkdir(parents=True, exist_ok=True)
    val_root.mkdir(parents=True, exist_ok=True)

    class_dirs = sorted([d for d in source_root.iterdir() if d.is_dir()])
    if not class_dirs:
        print("No class directories found under dataset/raw.")
        return

    total_train = 0
    total_val = 0
    for class_dir in class_dirs:
        train_count, val_count = copy_split(
            class_dir=class_dir,
            train_target=train_root / class_dir.name,
            val_target=val_root / class_dir.name,
            val_ratio=0.20,
            seed=42,
        )
        total_train += train_count
        total_val += val_count
        print(f"{class_dir.name}: train={train_count}, val={val_count}")

    print("")
    print("Done.")
    print(f"Total train images: {total_train}")
    print(f"Total val images: {total_val}")
    print(f"Output folders: {train_root} and {val_root}")


if __name__ == "__main__":
    main()
