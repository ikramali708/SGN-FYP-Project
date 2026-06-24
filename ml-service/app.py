import logging
from contextlib import asynccontextmanager
from io import BytesIO
import json
from pathlib import Path

import numpy as np
import tensorflow as tf
from fastapi import FastAPI, File, HTTPException, UploadFile
from PIL import Image

logger = logging.getLogger(__name__)

# PlantVillage / Kaggle "New Plant Diseases Dataset" — 38 classes in the same order as
# `ImageDataGenerator(...).flow_from_directory` (sorted class subfolder names) and as the
# Harimitra model's published `class_name` list (see sudhir75/Harimitra main.py on Hugging Face).
PLANT_VILLAGE_LABELS = [
    "Apple___Apple_scab",
    "Apple___Black_rot",
    "Apple___Cedar_apple_rust",
    "Apple___healthy",
    "Blueberry___healthy",
    "Cherry_(including_sour)___Powdery_mildew",
    "Cherry_(including_sour)___healthy",
    "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot",
    "Corn_(maize)___Common_rust_",
    "Corn_(maize)___Northern_Leaf_Blight",
    "Corn_(maize)___healthy",
    "Grape___Black_rot",
    "Grape___Esca_(Black_Measles)",
    "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)",
    "Grape___healthy",
    "Orange___Haunglongbing_(Citrus_greening)",
    "Peach___Bacterial_spot",
    "Peach___healthy",
    "Pepper,_bell___Bacterial_spot",
    "Pepper,_bell___healthy",
    "Potato___Early_blight",
    "Potato___Late_blight",
    "Potato___healthy",
    "Raspberry___healthy",
    "Soybean___healthy",
    "Squash___Powdery_mildew",
    "Strawberry___Leaf_scorch",
    "Strawberry___healthy",
    "Tomato___Bacterial_spot",
    "Tomato___Early_blight",
    "Tomato___Late_blight",
    "Tomato___Leaf_Mold",
    "Tomato___Septoria_leaf_spot",
    "Tomato___Spider_mites Two-spotted_spider_mite",
    "Tomato___Target_Spot",
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    "Tomato___Tomato_mosaic_virus",
    "Tomato___healthy",
]

IMG_SIZE = 224
LOW_CONFIDENCE_THRESHOLD = 0.60
_BASE = Path(__file__).resolve().parent
_MODEL_PRIMARY = _BASE / "plant_disease_efficientnet.h5"
_MODEL_FALLBACK = _BASE / "model.h5"
MODEL_PATH = _MODEL_PRIMARY if _MODEL_PRIMARY.is_file() else _MODEL_FALLBACK
CLASS_INDICES_PATH = Path(__file__).resolve().parent / "class_indices.json"
model = None
CLASS_NAMES = PLANT_VILLAGE_LABELS


def load_class_names():
    if not CLASS_INDICES_PATH.is_file():
        logger.warning("class_indices.json not found, using default labels list.")
        return PLANT_VILLAGE_LABELS
    try:
        with CLASS_INDICES_PATH.open("r", encoding="utf-8") as f:
            raw_mapping = json.load(f)
        if not isinstance(raw_mapping, dict):
            raise ValueError("class_indices.json must contain a JSON object.")

        # Expected format from Keras generator: {"class_name": index, ...}
        if all(isinstance(value, int) for value in raw_mapping.values()):
            return [name for name, _ in sorted(raw_mapping.items(), key=lambda item: item[1])]

        # Alternate format: {"0": "class_name", ...}
        index_to_name = {}
        for key, value in raw_mapping.items():
            index_to_name[int(key)] = str(value)
        return [name for _, name in sorted(index_to_name.items(), key=lambda item: item[0])]
    except Exception:
        logger.exception("Failed to load class indices from %s", CLASS_INDICES_PATH)
        return PLANT_VILLAGE_LABELS


@asynccontextmanager
async def lifespan(app: FastAPI):
    global model, CLASS_NAMES
    if not MODEL_PATH.is_file():
        msg = f"Model file not found: {MODEL_PATH}"
        logger.error(msg)
        raise RuntimeError(msg)
    try:
        model = tf.keras.models.load_model(MODEL_PATH)
        CLASS_NAMES = load_class_names()
        logger.info("Loaded Keras model from %s", MODEL_PATH)
    except Exception:
        logger.exception("Failed to load Keras model from %s", MODEL_PATH)
        raise
    yield
    model = None


app = FastAPI(lifespan=lifespan)


@app.get("/")
def root():
    return "API is running"


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    raw = await file.read()
    image = Image.open(BytesIO(raw))
    image = image.convert("RGB")
    image = image.resize((IMG_SIZE, IMG_SIZE))
    arr = np.asarray(image, dtype=np.float32) / 255.0
    batch = np.expand_dims(arr, axis=0)
    predictions = model.predict(batch, verbose=0)
    class_id = int(np.argmax(predictions[0]))
    confidence = float(np.max(predictions[0]))
    if 0 <= class_id < len(CLASS_NAMES):
        disease_name = CLASS_NAMES[class_id]
    else:
        disease_name = "Unknown"
    response = {
        "disease_name": disease_name,
        "class_id": class_id,
        "confidence": confidence,
    }
    if confidence < LOW_CONFIDENCE_THRESHOLD:
        response["low_confidence"] = True
    return response
