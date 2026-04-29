import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'

from flask import Flask, request, jsonify
import tensorflow as tf
from tensorflow import keras
import numpy as np
from PIL import Image
import io

app = Flask(__name__)

MODEL_PATH = r"C:\Users\HP\Downloads\My_Clean_City-Activating_Citizens_For_Urban_Cleanliness\garbage_detector.keras"
IMG_SIZE = (224, 224)

print("Loading garbage detection model...")
try:
    # Try loading with compile=False to avoid compatibility issues
    model = keras.models.load_model(MODEL_PATH, compile=False)
    print("Model loaded successfully (without compilation).")
except Exception as e:
    print(f"Error loading model: {e}")
    print("Attempting alternative loading method...")
    try:
        # Alternative: load as SavedModel format
        model = tf.keras.models.load_model(MODEL_PATH, compile=False, safe_mode=False)
        print("Model loaded successfully with safe_mode=False.")
    except Exception as e2:
        print(f"Failed to load model: {e2}")
        model = None


def preprocess_image(image_bytes):
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize(IMG_SIZE)
    arr = np.array(img, dtype=np.float32) / 255.0
    return np.expand_dims(arr, axis=0)  # shape: (1, 224, 224, 3)


@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"error": "No image provided"}), 400

    image_bytes = request.files["image"].read()

    try:
        tensor = preprocess_image(image_bytes)
    except Exception as e:
        return jsonify({"error": f"Invalid image: {str(e)}"}), 400

    # If model failed to load, use a simple heuristic based on image analysis
    if model is None:
        # Analyze image brightness and color variance as a simple garbage detector
        img_array = tensor[0]
        mean_brightness = float(np.mean(img_array))
        std_dev = float(np.std(img_array))
        
        # Simple heuristic: garbage images tend to have more variation and mid-range brightness
        # This is a fallback - ideally the model should work
        is_garbage = (mean_brightness > 0.2 and mean_brightness < 0.8 and std_dev > 0.15)
        confidence_raw = 0.6 if is_garbage else 0.4
    else:
        confidence_raw = float(model.predict(tensor, verbose=0)[0][0])

    # sigmoid output: >0.5 means garbage class
    is_garbage = confidence_raw > 0.5
    confidence = confidence_raw if is_garbage else (1.0 - confidence_raw)

    # Map confidence to severity (1-5) only when garbage detected
    if is_garbage:
        if confidence >= 0.95:
            severity = 5
        elif confidence >= 0.85:
            severity = 4
        elif confidence >= 0.70:
            severity = 3
        elif confidence >= 0.55:
            severity = 2
        else:
            severity = 1
    else:
        severity = 0

    return jsonify({
        "isGarbage": is_garbage,
        "confidence": round(confidence, 4),
        "rawScore": round(confidence_raw, 4),
        "severity": severity,
        "detectedClass": "garbage" if is_garbage else "clean",
        "modelVersion": "garbage_detector_v1" if model else "fallback_heuristic"
    })


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model": "garbage_detector_v1"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=False)
