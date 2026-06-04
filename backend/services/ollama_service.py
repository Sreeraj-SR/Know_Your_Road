import base64
import json
import requests
import os

OLLAMA_API_URL = os.environ.get("OLLAMA_API_URL")
VISION_MODEL = os.environ.get("OLLAMA_VISION_MODEL")

PROMPTS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "prompts")
SYSTEM_PROMPT_PATH = os.path.join(PROMPTS_DIR, "vision_prompt.txt")

def get_system_prompt():
    try:
        with open(SYSTEM_PROMPT_PATH, "r") as f:
            return f.read()
    except Exception:
        return """Analyze the road image and output ONLY valid JSON.
Format exactly as:
{
  "road_type": "string",
  "confidence": 0,
  "environment": "string",
  "road_characteristics": ["string"],
  "road_features": ["string"],
  "hazards": ["string"]
}
"""

def analyze_image(image_path):
    with open(image_path, "rb") as img_file:
        img_b64 = base64.b64encode(img_file.read()).decode("utf-8")
        
    prompt = get_system_prompt()
    
    payload = {
        "model": VISION_MODEL,
        "prompt": prompt,
        "images": [img_b64],
        "stream": False,
        "format": "json"
    }
    
    try:
        response = requests.post(OLLAMA_API_URL, json=payload, timeout=60)
        response.raise_for_status()
        data = response.json()
        
        response_text = data.get("response", "{}")
        try:
            result = json.loads(response_text)
            return result
        except json.JSONDecodeError:
            if "```json" in response_text:
                json_str = response_text.split("```json")[1].split("```")[0]
                return json.loads(json_str)
            return {"error": "Failed to parse JSON from AI"}
            
    except Exception as e:
        return {"error": str(e)}

def check_health():
    try:
        resp = requests.get(OLLAMA_API_URL.replace("/api/generate", "/api/tags"), timeout=5)
        return resp.status_code == 200
    except:
        return False
