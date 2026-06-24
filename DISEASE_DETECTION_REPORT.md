# Plant Disease Detection Module  
## Smart Green Nursery (SGN) - Technical Documentation Report

This document provides a complete technical report of the Plant Disease Detection module developed for the Smart Green Nursery (FYP) project. It is prepared for final-year project presentation, technical defense, and viva examination.

---

## 1. System Overview

### 1.1 What the Plant Disease Detection Feature Is
The Plant Disease Detection feature is an AI-assisted diagnosis module that allows users to upload a leaf image and receive:
- Predicted disease class
- Confidence score
- Context-aware treatment recommendation
- Preventive guidance

The feature is designed as a practical advisory tool for nursery operations, not as a replacement for expert agronomists.

### 1.2 End-to-End Working Flow
1. User uploads a plant leaf image in the React frontend.
2. Frontend performs lightweight canvas-based plant validation.
3. Frontend sends the image to ASP.NET Core backend endpoint.
4. Backend forwards image to FastAPI ML service (`/predict`).
5. ML service preprocesses image and runs model inference.
6. ML service returns predicted class, confidence, and low-confidence flag.
7. ASP.NET Core enriches response with treatment and prevention text.
8. Frontend displays final result with confidence-level warnings.

### 1.3 Architecture (React -> ASP.NET Core -> FastAPI -> ML Model)

| Layer | Technology | Responsibility |
|---|---|---|
| Presentation | React (Vite) | Upload UI, preview, client-side validation, result display |
| Business/API | ASP.NET Core | Auth-protected API, orchestration, enrichment with recommendations |
| ML Inference Service | FastAPI (Python) | Image preprocessing, model inference, confidence scoring |
| Model | TensorFlow/Keras (`.h5`) | Disease classification into 38 classes |

---

## 2. ML Model Details

### 2.1 Model Architecture
- Backbone: **MobileNetV2** (pretrained on ImageNet)
- Transfer Learning classifier head for PlantVillage disease classes
- Inference image size: **224 x 224**
- Output classes: **38**

### 2.2 Why MobileNetV2 Was Chosen
MobileNetV2 was selected due to:
- Strong accuracy/efficiency trade-off
- Lightweight architecture suitable for fast inference
- Proven transfer learning performance on plant disease datasets
- Lower compute overhead compared to heavier models

### 2.3 Training Strategy: Two-Phase Fine-Tuning

| Phase | Strategy | Learning Rate | Epochs | Objective |
|---|---|---|---|---|
| Phase 1 | Freeze base feature extractor, train top layers | 1e-3 | 15 | Learn dataset-specific classifier head quickly |
| Phase 2 | Unfreeze last 30 layers and fine-tune | 1e-5 | 15 | Improve domain adaptation while preserving pretrained knowledge |

### 2.4 Final Accuracy
- Validation accuracy achieved: **~90-93%**

---

## 3. Dataset Details

| Attribute | Value |
|---|---|
| Dataset Name | PlantVillage Dataset |
| Source | Kaggle (`abdallahalidev/plantvillage-dataset`) |
| Total Images | ~54,000+ |
| Training Images | 43,429 |
| Validation Images | 10,876 |
| Split Ratio | 80% train / 20% validation |
| Image Type | RGB color images |
| Number of Classes | 38 (diseased + healthy categories) |

---

## 4. All 38 Detectable Diseases

| Class ID | Plant | Disease Class | Brief Description |
|---|---|---|---|
| 0 | Apple | Apple scab | Fungal disease causing dark scabby lesions on leaves/fruit. |
| 1 | Apple | Black rot | Fungal infection causing leaf spots, fruit rot, and cankers. |
| 2 | Apple | Cedar apple rust | Rust disease producing orange-yellow leaf spots. |
| 3 | Apple | Healthy | No visible disease symptoms. |
| 4 | Blueberry | Healthy | No visible disease symptoms. |
| 5 | Cherry (including sour) | Powdery mildew | White powdery fungal growth on leaf surfaces. |
| 6 | Cherry (including sour) | Healthy | No visible disease symptoms. |
| 7 | Corn (maize) | Cercospora leaf spot / Gray leaf spot | Rectangular gray lesions reducing photosynthesis. |
| 8 | Corn (maize) | Common rust | Rust pustules on leaves caused by fungal spores. |
| 9 | Corn (maize) | Northern Leaf Blight | Long cigar-shaped lesions on leaves. |
| 10 | Corn (maize) | Healthy | No visible disease symptoms. |
| 11 | Grape | Black rot | Circular lesions and fruit mummification from fungal attack. |
| 12 | Grape | Esca (Black Measles) | Trunk disease with leaf striping and berry spotting. |
| 13 | Grape | Leaf blight (Isariopsis Leaf Spot) | Brown angular spots causing leaf tissue damage. |
| 14 | Grape | Healthy | No visible disease symptoms. |
| 15 | Orange | Huanglongbing (Citrus greening) | Bacterial disease causing mottled leaves and poor fruit quality. |
| 16 | Peach | Bacterial spot | Angular dark lesions on leaves and fruit surface. |
| 17 | Peach | Healthy | No visible disease symptoms. |
| 18 | Pepper (bell) | Bacterial spot | Water-soaked lesions turning dark and necrotic. |
| 19 | Pepper (bell) | Healthy | No visible disease symptoms. |
| 20 | Potato | Early blight | Concentric-ring lesions, often on older leaves first. |
| 21 | Potato | Late blight | Aggressive blight causing rapid tissue collapse. |
| 22 | Potato | Healthy | No visible disease symptoms. |
| 23 | Raspberry | Healthy | No visible disease symptoms. |
| 24 | Soybean | Healthy | No visible disease symptoms. |
| 25 | Squash | Powdery mildew | Powdery fungal colonies on leaves and stems. |
| 26 | Strawberry | Leaf scorch | Dark purple-red spots and leaf edge scorching. |
| 27 | Strawberry | Healthy | No visible disease symptoms. |
| 28 | Tomato | Bacterial spot | Small dark lesions on foliage and fruit. |
| 29 | Tomato | Early blight | Target-like concentric lesions on lower leaves. |
| 30 | Tomato | Late blight | Water-soaked lesions with rapid necrosis spread. |
| 31 | Tomato | Leaf Mold | Olive-green mold growth under humid conditions. |
| 32 | Tomato | Septoria leaf spot | Many small circular leaf spots with dark margins. |
| 33 | Tomato | Spider mites (Two-spotted spider mite) | Mite damage causing stippling, bronzing, and webbing. |
| 34 | Tomato | Target Spot | Brown lesions with concentric zones on leaves/fruit. |
| 35 | Tomato | Tomato Yellow Leaf Curl Virus | Viral curling/yellowing and severe growth stunting. |
| 36 | Tomato | Tomato mosaic virus | Viral mosaic pattern, distortion, and reduced vigor. |
| 37 | Tomato | Healthy | No visible disease symptoms. |

---

## 5. Training Process (Step by Step)

### 5.1 Compute Environment
- Platform: **Google Colab / Kaggle Notebooks**
- GPU Tier: Free GPU
- GPU Model: **Tesla T4**
- Available VRAM: **13757 MB**
- Total training duration: **~4-5 hours**

### 5.2 Data Augmentation Strategy
To improve generalization and reduce overfitting:
- Rotation: 30 degrees
- Width shift: 0.2
- Height shift: 0.2
- Zoom: 0.2
- Horizontal flip: enabled
- Fill mode: `nearest`

### 5.3 Callback Configuration

| Callback | Setting | Purpose |
|---|---|---|
| EarlyStopping | `patience=5` | Stop training when validation stalls to prevent overfitting |
| ReduceLROnPlateau | `factor=0.3, patience=3` | Lower learning rate when progress slows |
| ModelCheckpoint | Save best only | Persist best validation model for deployment |

### 5.4 High-Level Training Timeline
1. Dataset preparation and split verification.
2. Augmented data pipeline setup.
3. Phase 1 transfer learning training (frozen backbone).
4. Phase 2 fine-tuning (last 30 layers unfrozen).
5. Best model checkpoint selected and exported.
6. Class index mapping saved for inference decoding.

---

## 6. FastAPI ML Service

### 6.1 Service Configuration
- Framework: **FastAPI**
- Runtime Port: **8000**
- Main inference endpoint: `POST /predict`
- Input type: `multipart/form-data` image file

### 6.2 Inference Processing Pipeline
1. Receive uploaded image file.
2. Convert image to RGB.
3. Resize image to 224x224.
4. Normalize pixel values by dividing by 255.
5. Run `model.predict()`.
6. Compute `argmax` for predicted class ID.
7. Extract confidence score for predicted class.
8. Return structured JSON response.

### 6.3 Output Format
```json
{
  "disease_name": "Tomato___Early_blight",
  "class_id": 29,
  "confidence": 0.85,
  "low_confidence": true
}
```

- Low-confidence threshold: **0.60**
- Model file: `plant_disease_efficientnet.h5`
- Class mapping file: `class_indices.json`

---

## 7. ASP.NET Core Integration

### 7.1 API Endpoint
- Endpoint: `POST /api/plant-disease/detect`

### 7.2 Integration Responsibilities
- Accept image upload from authenticated React client.
- Forward image payload to FastAPI `POST /predict`.
- Parse ML response (`disease_name`, `class_id`, `confidence`, `low_confidence`).
- Enrich result with domain recommendations:
  - Treatment actions
  - Prevention practices
- Return enriched payload to frontend in a single response.

### 7.3 Why Backend Enrichment Is Important
- Centralizes recommendation logic
- Keeps frontend lightweight
- Makes recommendation updates possible without model retraining

---

## 8. React Frontend Integration

### 8.1 UI Integration
- Component: `PlantDiseaseDetector.jsx`
- Route: `/customer/account/plant-disease`
- Access: Protected route (login required)

### 8.2 Implemented Features
- Image upload and instant preview
- Canvas-based plant validation (green pixels > 10%)
- Loading spinner during detection request
- Result panel showing:
  - Disease name
  - Confidence percentage
  - Treatment
  - Prevention
- Confidence guidance (low/moderate/high)
- Red error message for non-plant images

### 8.3 UX Safeguards
- Prevent submission without image
- Display clear errors from backend or validation stage
- Encourage better image quality through helper tips

---

## 9. Key Technical Decisions and Justification

| Decision | Rationale |
|---|---|
| MobileNetV2 backbone | Lightweight, fast inference, strong transfer performance |
| Transfer learning | Reduces compute/time needs and leverages ImageNet features |
| Input size 224x224 | Native MobileNetV2 input, balances speed and representation quality |
| FastAPI for ML serving | High performance, simple Python deployment for TensorFlow inference |
| Separate ML microservice | Isolates ML dependencies from core backend, improves maintainability |
| Confidence threshold 0.60 | Practical balance: warns users when certainty is likely insufficient |

---

## 10. Model Performance

### 10.1 Quantitative Performance
- Validation Accuracy: **~90-93%**
- Original baseline confidence behavior (basic CNN): **~4-7%**
- Improved MobileNetV2 confidence behavior: **~60-90%**
- Relative practical improvement: **~10-15x** over original baseline behavior

### 10.2 Practical Impact
- Significant uplift in usable predictions
- Better stability across disease categories
- Confidence-driven warnings reduce over-trust in uncertain outputs

---

## 11. Known Limitations

1. Model is trained on PlantVillage, which has relatively controlled image conditions.
2. Real-world field images can produce lower confidence due to lighting, blur, and clutter.
3. Coverage is limited to 14 plant species represented in PlantVillage classes.
4. Healthy-class recognition can degrade in noisy real-world captures.
5. Complex backgrounds and mixed leaves may reduce prediction reliability.

---

## 12. Files Structure

```text
ml-service/
|- app.py                         (FastAPI main app)
|- plant_disease_efficientnet.h5  (trained model)
|- class_indices.json             (class mappings)
|- train_model.py                 (training script)
|- download_dataset.py            (dataset preparation)
|- colab_training.ipynb           (Google Colab notebook)
|- requirements.txt               (Python dependencies)
`- README_TRAINING.md             (training guide)
```

---

## Conclusion

The SGN Plant Disease Detection module combines modern transfer learning, practical microservice architecture, and user-centric frontend safeguards to provide reliable and interpretable disease guidance. The design aligns with real FYP engineering expectations: modularity, explainability, deployment feasibility, and measurable model improvement from baseline to production-ready inference.
