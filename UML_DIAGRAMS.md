# EmoSense AI - UML Diagrams & System Design

## 📐 Class Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    EmotionDetector                          │
├─────────────────────────────────────────────────────────────┤
│ - model: KerasModel                                         │
│ - face_cascade: CascadeClassifier                           │
│ - emotions: List[str]                                       │
├─────────────────────────────────────────────────────────────┤
│ + load_model(path: str): void                              │
│ + detect_face(image: ndarray): Tuple                       │
│ + preprocess_image(image: ndarray): ndarray                │
│ + predict(image: ndarray): Dict                            │
└─────────────────────────────────────────────────────────────┘
         △
         │ uses
         │
┌────────┴────────────────────────────────────────────────────┐
│                                                              │
│  ┌──────────────────────────────────────┐                   │
│  │      PredictionService               │                   │
│  ├──────────────────────────────────────┤                   │
│  │ - detector: EmotionDetector          │                   │
│  │ - db_service: DatabaseService       │                   │
│  ├──────────────────────────────────────┤                   │
│  │ + process_prediction(): Dict         │                   │
│  │ + store_result(): void               │                   │
│  │ + get_metrics(): Dict                │                   │
│  └──────────────────────────────────────┘                   │
│           △                                                  │
│           │ uses                                             │
│           │                                                  │
│  ┌────────┴──────────────────────────────┐                  │
│  │                                       │                  │
│  ▼                                       ▼                  │
│ ┌──────────────────────┐    ┌──────────────────────┐        │
│ │  DatabaseService     │    │  VisualizationService│        │
│ ├──────────────────────┤    ├──────────────────────┤        │
│ │ - mongo_client       │    │ - matplotlib         │        │
│ │ - collection         │    │ - pyplot             │        │
│ ├──────────────────────┤    ├──────────────────────┤        │
│ │ + insert()           │    │ + plot_confusion()   │        │
│ │ + find()             │    │ + plot_metrics()     │        │
│ │ + aggregate()        │    │ + plot_distribution()│        │
│ └──────────────────────┘    └──────────────────────┘        │
│                                                              │
│  ┌────────────────────────────────────────┐                 │
│  │      ImageProcessor                    │                 │
│  ├────────────────────────────────────────┤                 │
│  │ - cv2: OpenCV                          │                 │
│  │ - numpy: NumPy                         │                 │
│  ├────────────────────────────────────────┤                 │
│  │ + decode_base64(): ndarray             │                 │
│  │ + convert_grayscale(): ndarray         │                 │
│  │ + resize(): ndarray                    │                 │
│  │ + normalize(): ndarray                 │                 │
│  └────────────────────────────────────────┘                 │
└──────────────────────────────────────────────────────────────┘
```

---

## 🔄 Sequence Diagram - Emotion Detection Flow

```
User        Frontend        Backend         Model         Database
│            │              │               │              │
│ Click      │              │               │              │
│ Camera─────>│              │               │              │
│            │ Capture Frame│               │              │
│            │─────────────>│               │              │
│            │ Frame Loaded │               │              │
│            │<─────────────│               │              │
│            │              │               │              │
│            │ Convert Base64               │              │
│            │              │               │              │
│            │ POST /predict               │              │
│            │─────────────>│               │              │
│            │              │ Process Image│              │
│            │              │ (Grayscale, Resize)         │
│            │              │─────>        │              │
│            │              │      Predict │              │
│            │              │      Return  │              │
│            │              │<─────        │              │
│            │              │               │              │
│            │              │ Store Result │              │
│            │              │──────────────────────>      │
│            │              │               │   Stored   │
│            │              │               │<───────────┘
│            │              │               │              │
│            │ Return JSON   │               │              │
│            │<─────────────│               │              │
│            │              │               │              │
│ Update UI  │              │               │              │
│<───────────│              │               │              │
│            │              │               │              │
│ (Repeat for next frame every 30ms)       │              │
```

---

## 🏗️ Component Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│                     Frontend Application                         │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              React Components                             │  │
│  ├───────────────────────────────────────────────────────────┤  │
│  │ • IndexPage (Emotion Detection)                           │  │
│  │ • ComparePage (Model Comparison)                          │  │
│  │ • ReportPage (Predictions History)                        │  │
│  │ • DatabasePage (Dataset Analytics) ⭐                     │  │
│  │ • UI Components (Button, Card, Chart, Dialog)             │  │
│  └───────────────────────────────────────────────────────────┘  │
│           │                                                       │
│           ├────→ Axios HTTP Client                               │
│           │                                                       │
│  ┌────────┴───────────────────────────────────────────────────┐  │
│  │        TypeScript / Vite Build System                      │  │
│  └────────────────────────────────────────────────────────────┘  │
│                      │                                            │
└──────────────────────┼────────────────────────────────────────────┘
                       │
                       │ HTTP/CORS
                       │ (localhost:5000)
                       ▼
┌──────────────────────────────────────────────────────────────────┐
│                    Backend Server (Flask)                        │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │             Flask API Layer                               │  │
│  ├───────────────────────────────────────────────────────────┤  │
│  │ • /predict           (POST)                               │  │
│  │ • /api/models/metrics (GET)                               │  │
│  │ • /api/dataset/analysis (GET) ⭐                          │  │
│  │ • /api/reports/generate (GET)                             │  │
│  └───────────────────────────────────────────────────────────┘  │
│           │         │         │          │                       │
│           ▼         ▼         ▼          ▼                       │
│  ┌──────────────┐ ┌────────────────┐ ┌──────────────┐           │
│  │   Image      │ │  ML Inference  │ │  Metrics     │           │
│  │  Processing  │ │    Engine      │ │  Calculator  │           │
│  │              │ │                │ │              │           │
│  │ • OpenCV     │ │ • TensorFlow   │ │ • Metrics    │           │
│  │ • NumPy      │ │ • CNN Model    │ │ • Confusion  │           │
│  │ • Grayscale  │ │ • Keras        │ │   Matrix     │           │
│  │ • Resize     │ │ • Inference    │ │ • Stats      │           │
│  └──────────────┘ └────────────────┘ └──────────────┘           │
│                           │                                       │
│  ┌───────────────────────┴────────────────────────────────────┐  │
│  │           Data Storage Layer                               │  │
│  ├───────────────────────────────────────────────────────────┤  │
│  │                                                            │  │
│  │  ┌─────────────────────┐         ┌────────────────────┐  │  │
│  │  │  MongoDB Cache      │         │  File System       │  │  │
│  │  │  (Optional)         │         │                    │  │  │
│  │  │ • Predictions       │         │ • Models (.h5)     │  │  │
│  │  │ • Metrics Cache     │         │ • Training Data    │  │  │
│  │  │ • Performance Logs  │         │ • Test Data        │  │  │
│  │  └─────────────────────┘         └────────────────────┘  │  │
│  │                                                            │  │
│  └───────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 📊 Entity Relationship Diagram (Database Schema)

```
┌──────────────────────────────────────────┐
│          Predictions Collection          │
├──────────────────────────────────────────┤
│ _id                  ObjectId (Primary)  │
│ predicted_emotion    String              │
│ probabilities        Array[Float]        │
│   - [Angry, ...]     [0.05, 0.02, ...]  │
│ timestamp            DateTime            │
│ image_hash           String (SHA-256)    │
│ model_used           String              │
│ confidence           Float               │
│ image_width          Integer             │
│ image_height         Integer             │
│ processing_time_ms   Integer             │
└──────────────────────────────────────────┘
         │
         │ Indexed on:
         │ - timestamp
         │ - predicted_emotion
         │ - image_hash
         │
         ▼
┌──────────────────────────────────────────┐
│      Metrics Cache Collection            │
├──────────────────────────────────────────┤
│ cache_key            String (Unique)     │
│ results              Object              │
│   - cnn              Object              │
│     - accuracy       Float               │
│     - precision      Float               │
│     - recall         Float               │
│     - f1_score       Float               │
│   - logistic         Object              │
│     - accuracy       Float               │
│   - logistic_balanced Object             │
│     - accuracy       Float               │
│ updated_at           DateTime            │
│ created_at           DateTime            │
└──────────────────────────────────────────┘
         │
         │ Indexed on:
         │ - cache_key
         │ - updated_at
         │
         ▼
┌──────────────────────────────────────────┐
│      Dataset Analysis Collection         │
├──────────────────────────────────────────┤
│ emotion              String               │
│ training_count       Integer              │
│ testing_count        Integer              │
│ total_count          Integer              │
│ train_percentage     Float                │
│ test_percentage      Float                │
│ analysis_date        DateTime             │
│ imbalance_ratio      Float                │
└──────────────────────────────────────────┘
```

---

## 🔀 State Diagram - Emotion Detection States

```
        ┌─────────────────────┐
        │   Initial State     │
        │  (App Loading)      │
        └──────────┬──────────┘
                   │
                   ▼
        ┌─────────────────────┐
        │ Waiting for Camera  │
        │   Permission        │
        └──────────┬──────────┘
                   │
          ┌────────┴────────┐
          │                 │
    Denied                 Granted
          │                 │
          ▼                 ▼
    ┌──────────┐    ┌──────────────────┐
    │  Error   │    │ Camera Ready     │
    │  State   │    │ (Permission OK)  │
    └──────────┘    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │ Initializing     │
                    │ Camera Stream    │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │  Capturing       │
                    │  Frames (Live)   │◄──────┐
                    └────────┬─────────┘       │
                             │                 │
                        Processing             │
                        (Every 30ms)           │
                             │                 │
                             ▼                 │
                    ┌──────────────────┐       │
                    │  Sending to      │       │
                    │  Backend         │       │
                    └────────┬─────────┘       │
                             │                 │
                             ▼                 │
                    ┌──────────────────┐       │
                    │  Getting         │       │
                    │  Prediction      │       │
                    └────────┬─────────┘       │
                             │                 │
                             ▼                 │
                    ┌──────────────────┐       │
                    │  Emotion Detected│       │
                    │  Updating UI     │       │
                    │  (Result Display)│       │
                    └────────┬─────────┘───────┘
                             │
                  ┌──────────┴──────────┐
                  │                     │
              User Clicks            User
              Stop/Close            Closes
                  │                   │
                  ▼                   ▼
            ┌──────────┐      ┌──────────────┐
            │  Stopped │      │   Shutdown   │
            │  State   │      │   State      │
            └──────────┘      └──────────────┘
```

---

## 🎯 Use Case Diagram

```
                         ┌────────────────────┐
                         │   EmoSense AI      │
                         │   System           │
                         └────────────────────┘
                                  │
                    ┌─────────────┼─────────────┐
                    │             │             │
                    ▼             ▼             ▼
            ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
            │   Detect     │ │   Compare    │ │   Analyze    │
            │   Emotion    │ │   Models     │ │   Dataset    │
            │              │ │              │ │ (New) ⭐     │
            └──────┬───────┘ └──────┬───────┘ └──────┬───────┘
                   │                │                │
        ┌──────────┘                │                │
        │                           │                │
        ▼                           ▼                ▼
   ┌─────────────┐        ┌──────────────────┐ ┌──────────────┐
   │ User        │        │ View Metrics     │ │ View Dataset │
   │ Activates   │        │ & Accuracy       │ │ Stats &      │
   │ Webcam      │        │                  │ │ Distribution │
   └────────────┬┘        └────────────────┬─┘ └──────┬───────┘
                │                          │          │
                │                          │          │
        ┌───────┴──────────────────────────┴──────────┴──────┐
        │                                                    │
        ▼                                                    ▼
   ┌──────────────┐                          ┌──────────────────┐
   │  Real-time   │                          │  Store in        │
   │  Emotion     │                          │  Database        │
   │  Display     │                          │  (Optional)      │
   └──────────────┘                          └──────────────────┘
```

---

## 🔀 Data Flow Diagram (Detailed)

```
                    ┌─────────────────────────┐
                    │   User's Webcam         │
                    └───────────┬─────────────┘
                                │
                                ▼
                    ┌─────────────────────────┐
                    │   Browser Canvas        │
                    │   Capture Frame         │
                    │   (30ms interval)       │
                    └───────────┬─────────────┘
                                │
                                ▼
                    ┌─────────────────────────┐
                    │   Base64 Encoding       │
                    │   (JPEG compression)    │
                    └───────────┬─────────────┘
                                │
                                ▼
                    ┌─────────────────────────┐
                    │   HTTP POST Request     │
                    │   /predict endpoint     │
                    └───────────┬─────────────┘
                                │
                ┌───────────────┼───────────────┐
                │               │               │
                ▼               ▼               ▼
        ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
        │ Base64       │ │ Image        │ │ Face         │
        │ Decode       │ │ Validation   │ │ Cascade      │
        │              │ │              │ │ Detection    │
        └──────┬───────┘ └──────┬───────┘ └──────┬───────┘
               │                │                │
               └────────┬───────┴────────┬───────┘
                        │                │
                        ▼                ▼
                ┌──────────────┐  ┌──────────────┐
                │ Grayscale    │  │ Extract ROI  │
                │ Conversion   │  │ (Face Region)│
                └──────┬───────┘  └──────┬───────┘
                       │                 │
                       └────────┬────────┘
                                │
                                ▼
                        ┌──────────────────┐
                        │ Resize to 48x48  │
                        │ Normalize (0-1)  │
                        └────────┬─────────┘
                                 │
                                 ▼
                        ┌──────────────────┐
                        │ CNN Model Load   │
                        │ Prediction       │
                        │ Forward Pass     │
                        └────────┬─────────┘
                                 │
                    ┌────────────┴──────────────┐
                    │                           │
                    ▼                           ▼
            ┌──────────────────┐      ┌──────────────────┐
            │ Emotion Label    │      │ Confidence       │
            │ (1 of 7)         │      │ Scores (7 values)│
            └────────┬─────────┘      └────────┬─────────┘
                     │                         │
                     └────────┬────────────────┘
                              │
                              ▼
                     ┌──────────────────┐
                     │ Store in MongoDB │
                     │ (if enabled)     │
                     │ • Timestamp      │
                     │ • Hash           │
                     │ • Result         │
                     └────────┬─────────┘
                              │
                              ▼
                     ┌──────────────────┐
                     │ JSON Response    │
                     │ Return to Client │
                     └────────┬─────────┘
                              │
                              ▼
                     ┌──────────────────┐
                     │ Update Frontend  │
                     │ • Display emotion│
                     │ • Show scores    │
                     │ • Update history │
                     │ • Refresh charts │
                     └──────────────────┘
```

---

## 🗂️ Module Dependency Diagram

```
┌──────────────────────────────────────────────────────────┐
│                   Application Layer                      │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌────────────────┐  ┌─────────────┐  ┌─────────────┐  │
│  │ API Endpoints  │  │   Views     │  │   Models    │  │
│  │ • /predict     │  │ • React     │  │ • Keras     │  │
│  │ • /api/*       │  │   Routes    │  │ • TensorFlow│  │
│  └────────┬───────┘  └──────┬──────┘  └──────┬──────┘  │
│           │                 │                 │         │
└───────────┼─────────────────┼─────────────────┼─────────┘
            │                 │                 │
┌───────────┼─────────────────┼─────────────────┼─────────┐
│ Business Logic Layer        │                 │         │
├───────────┼─────────────────┼─────────────────┼─────────┤
│           │                 │                 │         │
│  ┌────────▼──────┐  ┌───────▼──────┐  ┌──────▼──────┐ │
│  │ Prediction    │  │ Image        │  │ Dataset     │ │
│  │ Service       │  │ Processor    │  │ Analyzer    │ │
│  │               │  │              │  │ (New) ⭐    │ │
│  └────────┬──────┘  └───────┬──────┘  └──────┬──────┘ │
│           │                 │                 │        │
└───────────┼─────────────────┼─────────────────┼────────┘
            │                 │                 │
┌───────────┼─────────────────┼─────────────────┼────────┐
│ Infrastructure Layer        │                 │        │
├───────────┼─────────────────┼─────────────────┼────────┤
│           │                 │                 │        │
│  ┌────────▼──────┐  ┌───────▼──────┐  ┌──────▼──────┐│
│  │ Database      │  │ Face         │  │ OS/File    ││
│  │ Service       │  │ Cascade      │  │ System     ││
│  │ (MongoDB)     │  │ (OpenCV)     │  │            ││
│  └───────────────┘  └──────────────┘  └────────────┘│
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

## 🔐 Security Architecture

```
┌──────────────────────────────────────────────────────────┐
│              Threat Prevention Layers                    │
├──────────────────────────────────────────────────────────┤
│                                                          │
│ 1. Frontend Layer                                        │
│    • HTTPS/SSL encryption (production)                  │
│    • CORS policy enforcement                            │
│    • Input validation                                   │
│                                                          │
│ 2. Network Layer                                         │
│    • CORS headers verified                              │
│    • Base64 encoding for images                         │
│    • Encrypted transmission (HTTPS)                     │
│                                                          │
│ 3. Backend Layer                                         │
│    • Input sanitization                                 │
│    • Model inference isolation                          │
│    • Error message masking                              │
│                                                          │
│ 4. Data Layer                                            │
│    • No raw images stored (hash only)                   │
│    • MongoDB authentication (optional)                  │
│    • Data anonymization via hashing                     │
│                                                          │
│ 5. Processing Layer                                      │
│    • Image size limits enforced                         │
│    • Timeout protection                                 │
│    • Resource limits                                    │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

## 📈 System Scalability Architecture

```
Current Setup (Single Server)
┌─────────────────────────────────┐
│  Flask Backend                  │
│  • Single process               │
│  • localhost:5000               │
│  • 1-5 concurrent users         │
└─────────────────────────────────┘

Scalable Setup (Multiple Servers)
┌──────────────────────────────────────────────────────┐
│              Load Balancer (Nginx)                   │
│              • Distribute requests                   │
│              • Handle 100+ users                     │
└────────────────────┬─────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
        ▼            ▼            ▼
   ┌─────────┐  ┌─────────┐  ┌─────────┐
   │Flask #1 │  │Flask #2 │  │Flask #3 │
   │Instance │  │Instance │  │Instance │
   └────┬────┘  └────┬────┘  └────┬────┘
        │            │            │
        └────────────┼────────────┘
                     │
        ┌────────────┴──────────────┐
        │                           │
        ▼                           ▼
   ┌─────────────┐          ┌──────────────┐
   │ MongoDB     │          │ Redis Cache  │
   │ Cluster     │          │ (Optional)   │
   └─────────────┘          └──────────────┘
```

---

## 🎓 System Learning Path

```
Understanding EmoSense AI - Progressive Learning:

Level 1: Basic Usage
├─ What is emotion recognition?
├─ How to use the webcam feature
├─ Understanding emotion labels
└─ Reading confidence scores

Level 2: System Architecture
├─ Frontend & Backend separation
├─ API endpoints and requests
├─ Database integration
└─ Real-time processing

Level 3: Machine Learning
├─ CNN architecture basics
├─ Image preprocessing
├─ Model training concept
├─ Predictions & probabilities
└─ Metrics (accuracy, precision, recall)

Level 4: Advanced Topics
├─ Class imbalance handling
├─ Transfer learning
├─ Model ensemble methods
├─ Performance optimization
└─ Deployment strategies

Level 5: Production Ready
├─ Scalability
├─ Security hardening
├─ Monitoring & logging
├─ Continuous improvement
└─ Documentation maintenance
```

---

## 📋 Summary Table

| Aspect | Details |
|--------|---------|
| **Architecture** | Microservices (Frontend + Backend) |
| **ML Model** | CNN with 7 emotion classes |
| **API Type** | RESTful with JSON |
| **Database** | MongoDB (optional) |
| **Real-time** | Yes (30 FPS processing) |
| **Models Supported** | 3 (CNN, Logistic, Balanced) |
| **Total Dataset** | 35,888 images |
| **Class Balance** | 16.43x imbalance (manageable) |
| **Deployment** | Flask + React local/cloud |
| **Security** | Hash-based storage, no raw images |
| **Scalability** | Can be load-balanced |
| **Documentation** | Comprehensive with diagrams |

---

**Created:** May 16, 2026  
**Last Updated:** May 16, 2026  
**Status:** ✅ Complete with UML Diagrams
