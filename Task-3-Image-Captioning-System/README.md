# AI Image Caption Generator

An enterprise-ready AI Image Captioning System featuring a modern React/Next.js frontend dashboard, a Python FastAPI backend, database integration (PostgreSQL with SQLite fallback), an object detection pipeline (Faster R-CNN), and print-text recognition (EasyOCR).

---

## 🏗️ System Architecture

Our platform combines computer vision and NLP models to deliver rich, multi-layered visual analysis:

```
                      [ Client Web Dashboard ]
                                │
               (Multipart Image Upload & API Calls)
                                │
                                v
                       [ FastAPI Backend ]
                                │
          ┌────────────────────┼────────────────────┐
          ▼                    ▼                    ▼
   [ PostgreSQL ]        [ ML Pipelines ]     [ Core Services ]
   (Users, Images,       ├─ ResNet50+LSTM     ├─ EasyOCR (Text)
    Captions Logs)       └─ HF BLIP           ├─ Faster R-CNN (Objects)
                                              ├─ ReportLab (PDFs)
                                              └─ Translation Engine
```

### AI Pipeline Paths
1. **Custom ResNet50 + LSTM**: Standard encoder-decoder model. ResNet50 extracts 2048-dimensional visual vectors which are projected and fed into an LSTM language cell to generate sequential word tokens.
2. **Transformer (BLIP / ViT-GPT2)**: Zero-shot transformer-based vision-language alignment models used for high-fidelity caption generation out-of-the-box.

---

## 📂 Project Folder Structure

```
AI Image Caption.ai/
│
├── backend/
│   ├── app/
│   │   ├── api/             # FastAPI routers (auth, image, caption, history, admin)
│   │   ├── core/            # Config, SQLAlchemy DB, JWT security utils
│   │   ├── models/          # SQLAlchemy Database Models (User, Image, Caption)
│   │   ├── schemas/         # Pydantic validation schemas
│   │   ├── services/        # Auth, OCR, Object Detection, PDF, Translations
│   │   ├── ml/              # Custom ResNet+LSTM architecture, training, and evaluations
│   │   └── main.py          # FastAPI application entrypoint
│   │
│   ├── tests/               # API endpoint unit tests
│   ├── requirements.txt     # Python backend dependencies
│   ├── Dockerfile           # Backend container build instructions
│   ├── docker-compose.yml   # Multi-service DB & Backend orchestration
│   ├── init_db.py           # Database tables initialize and seeding script
│   └── .env.example         # App environment config template
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Shared components (Sidebar Layout)
│   │   ├── context/         # AuthContext, ThemeContext
│   │   ├── pages/           # Next.js workspace routes (index, login, dashboard, caption, history, admin)
│   │   ├── styles/          # globals.css styling
│   │   └── utils/           # api fetch helpers
│   │
│   ├── package.json         # Node.js dependencies
│   ├── tailwind.config.js   # Tailwind theme colors
│   ├── tsconfig.json        # TypeScript configuration
│   └── next.config.js       # Next.js configurations
│
└── README.md                # System documentation
```

---

## 🚀 Local Installation & Setup

### 🐍 Backend setup (FastAPI)
1. Navigate into backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a python virtual environment:
   ```bash
   python -m venv venv
   # Windows
   .\venv\Scripts\activate
   # Linux/macOS
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy the environment variables template and customize details:
   ```bash
   copy .env.example .env
   ```
5. Initialize tables and seed the default admin account:
   ```bash
   python init_db.py
   ```
6. Run the FastAPI dev server:
   ```bash
   uvicorn app.main:app --reload
   ```
   *The backend documentation will be accessible at: `http://localhost:8000/docs`*

### ⚛️ Frontend setup (Next.js)
1. Navigate into frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Boot the Next.js local server:
   ```bash
   npm run dev
   ```
   *The application will boot at: `http://localhost:3000`*

---

## 🔒 Default Credentials
For quick local testing, the database seeds a default administrator profile:
- **Username**: `admin`
- **Password**: `admin123`

---

## 📡 API Endpoints

### 🔑 Authentication
- **`POST /api/register`**: Registers a new profile (username, email, password).
- **`POST /api/login`**: Sign-in endpoint. Returns a signed JWT access token.
- **`POST /api/forgot-password`**: Forgot password recovery prompt.

### 🖼️ Workspace & Captions
- **`POST /api/upload-image`**: Save uploaded multipart files to disk upload folders.
- **`POST /api/generate-caption/{image_id}`**: Runs vision feature extractors, object labels tags, EasyOCR, and generates descriptions.
- **`POST /api/generate-caption/regenerate/{image_id}`**: Force re-run inference decoders.
- **`GET /api/history`**: Search and query historical logs.
- **`GET /api/history/{caption_id}/download-pdf`**: Exports structured PDF analysis reports.
- **`POST /api/history/{caption_id}/translate`**: Translates logs into Spanish, French, German, or Chinese.

---

## 🤖 Model Training Pipeline

To train the custom **ResNet50 + LSTM** Encoder-Decoder model on the Flickr8k or Flickr30k dataset:

1. Download the images and captions annotations CSV file.
2. Structure the dataset folder as follows:
   ```
   data/
   ├── images/
   │   ├── image1.jpg
   │   └── image2.jpg
   └── captions.txt (CSV format: image_name, caption)
   ```
3. Start training:
   ```bash
   python backend/app/ml/train.py --root_dir ./data/images --captions_file ./data/captions.txt --epochs 15
   ```
4. Check training graphs on TensorBoard:
   ```bash
   tensorboard --logdir runs/
   ```
5. Evaluate model performance using BLEU scores:
   ```bash
   python backend/app/ml/evaluate.py --checkpoint_dir ./static/models
   ```
