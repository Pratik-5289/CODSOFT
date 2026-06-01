import re

def clean_input(text):
    """
    Cleans the input text by:
    1. Converting to lowercase (case-insensitive matching).
    2. Trimming leading and trailing whitespaces.
    3. Replacing multiple internal spaces with a single space.
    """
    if not text:
        return ""
    # Convert to lowercase
    cleaned = text.lower()
    # Remove leading/trailing space and reduce multiple spaces to one
    cleaned = re.sub(r'\s+', ' ', cleaned).strip()
    return cleaned

def get_bot_response(user_message):
    """
    Generates a rule-based response based on the cleaned user message.
    """
    cleaned_message = clean_input(user_message)
    
    # 1. Hello / Hi / Hey rules
    # We match complete words or simple inclusions.
    # Hello, hi, hey as stand-alone words or at the beginning of the message.
    if re.search(r'\b(hello|hi|hey)\b', cleaned_message):
        return "Hello! How can I help you today?"
        
    # 2. How are you
    elif "how are you" in cleaned_message:
        return "I'm doing well. Thank you for asking!"
        
    # 3. What is your name
    elif "what is your name" in cleaned_message or "your name" in cleaned_message:
        return "I am a rule-based chatbot."
        
    # 4. College / Exam / Assignment
    # Check if any of these words exist in the message.
    elif any(word in cleaned_message for word in ["college", "exam", "assignment"]):
        return "Please contact your faculty or check the college portal."
        
    # 5. Bye
    elif re.search(r'\b(bye|goodbye)\b', cleaned_message):
        return "Goodbye! Have a great day."
        
    # 6. Fallback response
    else:
        return "Sorry, I don't understand that question."
