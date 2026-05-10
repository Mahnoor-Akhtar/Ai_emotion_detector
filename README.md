# EmoSense AI - Emotion Detection System

An intelligent emotion detection system that uses deep learning to recognize facial expressions and emotions in real-time.

## 🎯 Project Overview

EmoSense AI is a full-stack application combining:
- **Backend**: Python Flask API with CNN-based emotion detection model
- **Frontend**: React + TypeScript web interface with shadcn/ui components

The system detects 7 different emotions:
- 😀 Happy
- 😢 Sad
- 😠 Angry
- 😲 Surprised
- 😨 Fear
- 🤢 Disgust
- 😐 Neutral

## 📁 Project Structure

```
EmoSense_AI/
├── backend/
│   ├── app.py                    # Flask API server
│   ├── requirements.txt          # Python dependencies
│   ├── train_model.py           # Model training script
│   ├── train_cnn.py            # CNN model training
│   ├── test_model.py           # Model testing utilities
│   ├── models/                  # Trained models directory
│   │   └── emotion_cnn_model.h5 # Pre-trained model
│   └── data/                    # Dataset directory
│       ├── train/               # Training data
│       └── test/                # Testing data
│
├── frontend/
│   ├── src/
│   │   ├── components/          # React components
│   │   │   └── ui/             # shadcn/ui components
│   │   ├── routes/             # Page routes
│   │   ├── lib/                # Utilities and helpers
│   │   ├── hooks/              # Custom React hooks
│   │   └── styles.css          # Global styles
│   ├── package.json            # Node dependencies
│   ├── vite.config.ts          # Vite configuration
│   └── tsconfig.json           # TypeScript configuration
│
└── README.md                    # This file
```

## 🚀 Getting Started

### Prerequisites
- Python 3.8 or higher
- Node.js 16+ and npm/yarn
- Git

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Run the Flask server:
```bash
python app.py
```

The API will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install Node dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## 📊 Model Information

- **Architecture**: Convolutional Neural Network (CNN)
- **Framework**: TensorFlow/Keras
- **Input**: Facial images (preprocessed)
- **Output**: Emotion classification with confidence scores
- **Emotions Detected**: 7 classes

### Training the Model

To train a new model:

```bash
cd backend
python train_cnn.py
```

### Testing the Model

To test the existing model:

```bash
cd backend
python test_model.py
```

## 🔌 API Endpoints

### Base URL
```
http://localhost:5000
```

### Available Endpoints

- `POST /predict` - Analyze emotion from image
- `GET /health` - Check API status
- `GET /models` - Get available models

## 🛠 Technology Stack

### Backend
- Flask
- TensorFlow/Keras
- OpenCV
- NumPy
- Pandas

### Frontend
- React 18+
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- TanStack Router

## 📝 Configuration

Create a `.env` file in the backend directory:

```
FLASK_ENV=development
FLASK_APP=app.py
MODEL_PATH=models/emotion_cnn_model.h5
```

## 🤝 Contributing

1. Create a feature branch (`git checkout -b feature/AmazingFeature`)
2. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
3. Push to the branch (`git push origin feature/AmazingFeature`)
4. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

**Mahnoor Akhtar**
- GitHub: [@Mahnoor-Akhtar](https://github.com/Mahnoor-Akhtar)

## 🙏 Acknowledgments

- TensorFlow/Keras team for the deep learning framework
- shadcn/ui for the component library
- The open-source community for various tools and libraries

## 📞 Support

For support, email or open an issue on the GitHub repository.

## 🔮 Future Enhancements

- [ ] Real-time webcam emotion detection
- [ ] Emotion history tracking
- [ ] Multi-face detection
- [ ] Emotion confidence visualization
- [ ] Model performance metrics dashboard
- [ ] Docker containerization
- [ ] CI/CD pipeline
- [ ] Database integration for emotion logs

---

**Last Updated**: May 2026
