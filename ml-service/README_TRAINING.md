# EfficientNetB3 Training Guide (Plant Disease Model)

This guide explains how to prepare data, train the new EfficientNetB3 model, and switch inference from the old `model.h5` to the new model.

## 1) Prepare dataset with `download_dataset.py`

From the `ml-service` folder:

```bash
python download_dataset.py
```

The script prints Kaggle download instructions and expects extracted PlantVillage class folders in:

`dataset/raw/<class_name>/*.jpg`

It creates:

- `dataset/train` (80%)
- `dataset/val` (20%)

## 2) Train EfficientNetB3 with `train_model.py`

Run:

```bash
python train_model.py
```

Training behavior:

- Input size: `224x224`
- Backbone: `EfficientNetB3` (ImageNet pretrained)
- 38 classes, `softmax` output
- Heavy augmentation: rotation, zoom, brightness, flips, channel shift
- Two-phase training:
  - Phase 1: base frozen, `lr=1e-3`, 10 epochs
  - Phase 2: unfreeze last 50 layers, `lr=1e-5`, 20 epochs
- Callbacks:
  - `EarlyStopping`
  - `ReduceLROnPlateau`
  - `ModelCheckpoint`

Outputs saved in `ml-service`:

- `plant_disease_efficientnet.h5`
- `class_indices.json`

## 3) Train on Google Colab (free GPU)

1. Open [Google Colab](https://colab.research.google.com/).
2. Runtime -> Change runtime type -> Hardware accelerator -> GPU.
3. Upload your `ml-service` folder (or clone your repo).
4. In Colab terminal/cell, install deps:
   ```bash
   pip install -r requirements.txt
   ```
5. Download dataset using Kaggle API in Colab:
   - Upload `kaggle.json`
   - Run:
     ```bash
     mkdir -p ~/.kaggle
     mv kaggle.json ~/.kaggle/
     chmod 600 ~/.kaggle/kaggle.json
     kaggle datasets download -d vipoooool/new-plant-diseases-dataset
     unzip -q new-plant-diseases-dataset.zip -d dataset_download
     ```
6. Place class folders into `dataset/raw` (matching `download_dataset.py` expected structure).
7. Run dataset split:
   ```bash
   python download_dataset.py
   ```
8. Train:
   ```bash
   python train_model.py
   ```
9. Download `plant_disease_efficientnet.h5` and `class_indices.json` back to your project `ml-service` folder.

## 4) Replace old model after training

- Keep old `model.h5` as backup.
- Place new files in `ml-service`:
  - `plant_disease_efficientnet.h5`
  - `class_indices.json`
- Restart FastAPI service.

`app.py` is configured to load `plant_disease_efficientnet.h5` by default and return:

- `disease_name`
- `class_id`
- `confidence`
- optional `low_confidence: true` when confidence `< 0.60`
