import json
from pathlib import Path

import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.applications import EfficientNetB3
from tensorflow.keras.applications.efficientnet import preprocess_input
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau
from tensorflow.keras.preprocessing.image import ImageDataGenerator

IMG_SIZE = (224, 224)
BATCH_SIZE = 32
NUM_CLASSES = 38
PHASE1_EPOCHS = 10
PHASE2_EPOCHS = 20
OUTPUT_MODEL = "plant_disease_efficientnet.h5"
OUTPUT_CLASS_INDICES = "class_indices.json"


def build_model():
    base_model = EfficientNetB3(
        include_top=False,
        weights="imagenet",
        input_shape=(IMG_SIZE[0], IMG_SIZE[1], 3),
    )
    base_model.trainable = False

    inputs = layers.Input(shape=(IMG_SIZE[0], IMG_SIZE[1], 3))
    x = preprocess_input(inputs)
    x = base_model(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.35)(x)
    outputs = layers.Dense(NUM_CLASSES, activation="softmax")(x)
    model = models.Model(inputs, outputs)
    return model, base_model


def create_generators(data_dir: Path):
    train_dir = data_dir / "train"
    val_dir = data_dir / "val"
    if not train_dir.exists() or not val_dir.exists():
        raise FileNotFoundError(
            "Expected dataset/train and dataset/val directories. "
            "Run download_dataset.py first."
        )

    train_datagen = ImageDataGenerator(
        preprocessing_function=preprocess_input,
        rotation_range=30,
        zoom_range=0.30,
        brightness_range=(0.7, 1.3),
        horizontal_flip=True,
        vertical_flip=True,
        channel_shift_range=30.0,
        width_shift_range=0.15,
        height_shift_range=0.15,
    )
    val_datagen = ImageDataGenerator(preprocessing_function=preprocess_input)

    train_gen = train_datagen.flow_from_directory(
        train_dir,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode="categorical",
        shuffle=True,
    )
    val_gen = val_datagen.flow_from_directory(
        val_dir,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode="categorical",
        shuffle=False,
    )
    return train_gen, val_gen


def save_class_indices(class_indices: dict, out_path: Path):
    with out_path.open("w", encoding="utf-8") as f:
        json.dump(class_indices, f, indent=2)


def main():
    root_dir = Path(__file__).resolve().parent
    data_dir = root_dir / "dataset"
    model_out = root_dir / OUTPUT_MODEL
    class_indices_out = root_dir / OUTPUT_CLASS_INDICES

    train_gen, val_gen = create_generators(data_dir)
    if len(train_gen.class_indices) != NUM_CLASSES:
        raise ValueError(
            f"Expected {NUM_CLASSES} classes, found {len(train_gen.class_indices)}."
        )
    save_class_indices(train_gen.class_indices, class_indices_out)
    print(f"Saved class indices to: {class_indices_out}")

    model, base_model = build_model()

    callbacks = [
        EarlyStopping(monitor="val_loss", patience=6, restore_best_weights=True),
        ReduceLROnPlateau(monitor="val_loss", factor=0.2, patience=3, min_lr=1e-7),
        ModelCheckpoint(
            filepath=str(model_out),
            monitor="val_accuracy",
            save_best_only=True,
            mode="max",
            verbose=1,
        ),
    ]

    print("Phase 1: training top layers (base frozen)")
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    model.fit(
        train_gen,
        validation_data=val_gen,
        epochs=PHASE1_EPOCHS,
        callbacks=callbacks,
    )

    print("Phase 2: fine-tuning last 50 base layers")
    base_model.trainable = True
    for layer in base_model.layers[:-50]:
        layer.trainable = False

    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-5),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    model.fit(
        train_gen,
        validation_data=val_gen,
        epochs=PHASE2_EPOCHS,
        callbacks=callbacks,
    )

    model.save(model_out)
    print(f"Training complete. Final model saved to: {model_out}")


if __name__ == "__main__":
    main()
