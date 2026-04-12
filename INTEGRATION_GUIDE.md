# Garbage Classifier Model Integration Guide

## Overview
The `garbage_classifier.h5` TensorFlow model has been successfully integrated into the MyCleanCity project as a Python microservice.

## Architecture

```
┌─────────────────┐      HTTP Request       ┌──────────────────┐
│  React Frontend │ ────────────────────────>│  Node.js Backend │
└─────────────────┘                          └──────────────────┘
                                                      │
                                                      │ HTTP POST
                                                      │ /predict
                                                      ▼
                                             ┌──────────────────┐
                                             │  Python ML       │
                                             │  Service (Flask) │
                                             │  Port: 5001      │
                                             └──────────────────┘
                                                      │
                                                      │ Load Model
                                                      ▼
                                             ┌──────────────────┐
                                             │ garbage_         │
                                             │ classifier.h5    │
                                             └──────────────────┘
```

## Files Created/Modified

### New Files:
1. `backend/ml-service/model_service.py` - Flask service for model inference
2. `backend/ml-service/requirements.txt` - Python dependencies
3. `backend/ml-service/garbage_classifier.h5` - Your trained model (copied)
4. `backend/ml-service/start.bat` - Windows startup script
5. `backend/ml-service/start.sh` - Linux/Mac startup script
6. `backend/ml-service/README.md` - ML service documentation

### Modified Files:
1. `backend/src/utils/aiDetection.js` - Updated to call ML service
2. `backend/package.json` - Added axios and form-data dependencies
3. `backend/.env` - Added ML_SERVICE_URL configuration

## Setup Instructions

### Step 1: Install Python Dependencies

```bash
cd backend/ml-service

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate.bat
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### Step 2: Install Node.js Dependencies

```bash
cd backend
npm install
```

### Step 3: Start the Services

#### Terminal 1 - Start ML Service:
```bash
cd backend/ml-service
# Windows:
.\start.bat
# Linux/Mac:
chmod +x start.sh
./start.sh
```

#### Terminal 2 - Start Backend:
```bash
cd backend
npm run dev
```

#### Terminal 3 - Start Frontend:
```bash
cd frontend
npm start
```

## How It Works

1. **User uploads image** via React frontend
2. **Backend receives image** and saves it temporarily
3. **Backend calls ML service** at `http://localhost:5001/predict`
4. **ML service processes image**:
   - Loads and preprocesses the image
   - Runs inference using `garbage_classifier.h5`
   - Returns classification results
5. **Backend receives prediction** and stores complaint with AI metadata
6. **User sees result** with confidence score and detected class

## API Endpoints

### ML Service (Port 5001)

#### Health Check
```bash
GET http://localhost:5001/health
```

#### Predict
```bash
POST http://localhost:5001/predict
Content-Type: multipart/form-data

Body: image file
```

Response:
```json
{
  "isGarbage": true,
  "confidence": 0.95,
  "severity": 3,
  "detectedClass": "plastic",
  "allPredictions": {
    "cardboard": 0.02,
    "glass": 0.01,
    "metal": 0.01,
    "paper": 0.01,
    "plastic": 0.95,
    "trash": 0.00
  },
  "modelVersion": "garbage_classifier_v1.0"
}
```

## Testing the Integration

### Test ML Service Directly:
```bash
curl -X POST http://localhost:5001/health
```

### Test with Image:
```bash
curl -X POST -F "image=@path/to/test-image.jpg" http://localhost:5001/predict
```

### Test Full Flow:
1. Open frontend at `http://localhost:3000`
2. Login as a citizen
3. Submit a complaint with an image
4. Check console logs to see ML predictions

## Troubleshooting

### ML Service Won't Start
- Ensure Python 3.8+ is installed
- Check if port 5001 is available
- Verify `garbage_classifier.h5` exists in `backend/ml-service/`

### Model Loading Error
- Check model file integrity
- Verify TensorFlow version compatibility
- Check console logs for specific error messages

### Backend Can't Connect to ML Service
- Ensure ML service is running on port 5001
- Check `ML_SERVICE_URL` in `backend/.env`
- Verify firewall settings

### Fallback Mode
If ML service is unavailable, the system automatically falls back to basic detection that accepts all images. Check backend logs for "Falling back to basic detection..." message.

## Model Configuration

The current implementation assumes:
- Input size: 224x224 RGB images
- Classes: cardboard, glass, metal, paper, plastic, trash
- Normalization: [0, 1] range

If your model uses different settings, update `model_service.py`:
- `target_size` in `preprocess_image()`
- `GARBAGE_CLASSES` array
- Normalization method

## Production Considerations

1. **Scaling**: Use Gunicorn/uWSGI for production Flask deployment
2. **Caching**: Implement Redis for prediction caching
3. **Monitoring**: Add logging and metrics collection
4. **Security**: Add API authentication between services
5. **Performance**: Consider batch processing for multiple images
6. **Deployment**: Containerize with Docker for easier deployment

## Next Steps

1. Test the integration with various garbage images
2. Fine-tune severity calculation based on your requirements
3. Add more garbage classes if needed
4. Implement prediction caching for duplicate images
5. Add monitoring and logging
6. Deploy to production environment
