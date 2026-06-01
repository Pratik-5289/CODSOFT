# Rule-Based Chatbot Backend (Flask)

This directory contains the complete backend for the UI/UX Chatbot college mini-project. It is built using Python with Flask, featuring a lightweight, rule-based NLP (Natural Language Processing) pattern-matching engine.

## Features
- **REST API**: Single endpoint `POST /chat` to receive messages and return replies.
- **Rule-Based Matching**: Processes user input with pre-defined conversation rules.
- **CORS Enabled**: Configured to connect seamlessly with the React/TanStack Start frontend.
- **Robust Error Handling**: Validation for inputs, empty bodies, and internal server faults.
- **Case-Insensitive & Space Cleansing**: Sanitizes inputs (strips spaces and converts to lowercase) before matching to ensure high reliability.

---

## Directory Structure
```text
backend/
├── app.py          # Main server file (Express/Flask setup, routes, middleware, CORS)
├── chatbot.py      # Rule-based NLP pattern-matching logic
├── requirements.txt# Backend library dependencies
└── README.md       # Setup & execution instructions (this file)
```

---

## Pre-Defined Chatbot Logic Rules
The chatbot matches user queries using the following rules (case-insensitive and whitespace-trimmed):

1. **Greetings**: If input contains the words `"hello"`, `"hi"`, or `"hey"` (as individual words).
   - **Response**: `"Hello! How can I help you today?"`
2. **State of Well-being**: If input contains the phrase `"how are you"`.
   - **Response**: `"I'm doing well. Thank you for asking!"`
3. **Identity**: If input contains `"what is your name"` or `"your name"`.
   - **Response**: `"I am a rule-based chatbot."`
4. **Academic queries**: If input contains the words `"college"`, `"exam"`, or `"assignment"`.
   - **Response**: `"Please contact your faculty or check the college portal."`
5. **Parting**: If input contains `"bye"` or `"goodbye"`.
   - **Response**: `"Goodbye! Have a great day."`
6. **Fallback**: If none of the conditions above match.
   - **Response**: `"Sorry, I don't understand that question."`

---

## Quick Start Guide

### Prerequisites
- Python 3.8 or higher installed on your system.

### 1. Install Dependencies
Open your terminal in this directory and run:
```bash
pip install -r requirements.txt
```

### 2. Start the Server
Run the Flask server:
```bash
python app.py
```
By default, the server runs on `http://127.0.0.1:5000`.

---

## API Documentation

### 1. Health Check
- **Endpoint**: `GET /`
- **Response**:
  ```json
  {
    "status": "online",
    "message": "Chatbot backend is up and running!"
  }
  ```

### 2. Get Chat Response
- **Endpoint**: `POST /chat`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "message": "hello chatbot!"
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "reply": "Hello! How can I help you today?"
  }
  ```
- **Error Response (400 Bad Request - Missing Message)**:
  ```json
  {
    "error": "Validation Error",
    "message": "Missing required field: 'message'."
  }
  ```
