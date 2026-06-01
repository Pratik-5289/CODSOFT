from flask import Flask, request, jsonify
from flask_cors import CORS
from chatbot import get_bot_response

# Initialize the Flask application
app = Flask(__name__)

# Enable Cross-Origin Resource Sharing (CORS)
# This allows our frontend application running on a different port/domain to communicate with this backend.
CORS(app)

# A simple root route to verify the backend is running
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status": "online",
        "message": "Chatbot backend is up and running!"
    }), 200

# Endpoint: POST /chat
# Receives user message and returns the rule-based chatbot reply
@app.route("/chat", methods=["POST"])
def chat():
    try:
        # Get JSON data from the request body
        data = request.get_json()

        # Validate that request contains JSON data
        if not data:
            return jsonify({
                "error": "Bad Request",
                "message": "Request body must be a valid JSON object."
            }), 400

        # Retrieve the 'message' field from the input JSON
        user_message = data.get("message")

        # Validate that the 'message' field is present and is a string
        if user_message is None:
            return jsonify({
                "error": "Validation Error",
                "message": "Missing required field: 'message'."
            }), 400
            
        if not isinstance(user_message, str):
            return jsonify({
                "error": "Validation Error",
                "message": "'message' field must be a text string."
            }), 400

        # Get chatbot reply using our pattern-matching module
        bot_reply = get_bot_response(user_message)

        # Return the response formatted as requested
        return jsonify({
            "reply": bot_reply
        }), 200

    except Exception as e:
        # Handle unexpected server-side errors gracefully
        print(f"Error occurred: {str(e)}")
        return jsonify({
            "error": "Internal Server Error",
            "message": "An unexpected error occurred on the server."
        }), 500

# Start the Flask development server
if __name__ == "__main__":
    # We run the application on host 0.0.0.0 and port 5000
    print("Starting Flask Chatbot backend on http://127.0.0.1:5000")
    app.run(host="0.0.0.0", port=5000, debug=True)
