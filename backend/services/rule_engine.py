import json
import os

DATASETS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "datasets")

def load_dataset(filename):
    path = os.path.join(DATASETS_DIR, filename)
    if os.path.exists(path):
        with open(path, "r") as f:
            return json.load(f)
    return []

def analyze_rules(ai_data):
    if "error" in ai_data:
        return ai_data
        
    road_types = load_dataset("road_types.json")
    safety_rules = load_dataset("safety_rules.json")
    road_hazards = load_dataset("road_hazards.json")
    
    road_type = ai_data.get("road_type", "").lower().replace(" ", "_")
    environment = ai_data.get("environment", "").lower().replace(" ", "_")
    hazards_detected = [h.lower().replace(" ", "_") for h in ai_data.get("hazards", [])]
    
    applicable_rules = []
    applicable_recommendations = []
    matched_hazards_info = []
    
    for h in road_hazards:
        if h["id"] in hazards_detected or h["name"].lower() in [hd.replace("_", " ") for hd in hazards_detected]:
            matched_hazards_info.append(h)
    
    for rule in safety_rules:
        cond = rule.get("condition", {})
        match = False
        
        if "road_type" in cond and cond["road_type"] in road_type:
            match = True
        elif "environment" in cond and cond["environment"] in environment:
            match = True
        elif "hazard" in cond:
            for hd in hazards_detected:
                if cond["hazard"] in hd:
                    match = True
                    break
                    
        if match:
            if rule["rule"] not in applicable_rules:
                applicable_rules.append(rule["rule"])
            if rule["recommendation"] not in applicable_recommendations:
                applicable_recommendations.append(rule["recommendation"])
            
    risk_level = "low"
    high_risk_hazards = [h for h in matched_hazards_info if h.get("risk_level") == "high"]
    medium_risk_hazards = [h for h in matched_hazards_info if h.get("risk_level") == "medium"]
    
    if len(high_risk_hazards) > 0:
        risk_level = "high"
    elif len(medium_risk_hazards) > 0 or len(hazards_detected) > 2:
        risk_level = "medium"
        
    summary = f"This is a {ai_data.get('road_type', 'road')} in a {ai_data.get('environment', 'unknown')} environment."
    if hazards_detected:
        summary += f" Detected hazards include {', '.join(ai_data.get('hazards', []))}."
        
    return {
        "road_type": ai_data.get("road_type", "Unknown"),
        "confidence": ai_data.get("confidence", 0),
        "environment": ai_data.get("environment", "Unknown"),
        "road_characteristics": ai_data.get("road_characteristics", []),
        "road_features": ai_data.get("road_features", []),
        "hazards": [h["name"] for h in matched_hazards_info] if matched_hazards_info else ai_data.get("hazards", []),
        "rules": applicable_rules,
        "recommendations": applicable_recommendations,
        "risk_level": risk_level,
        "summary": summary
    }
