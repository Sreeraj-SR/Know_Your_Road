import os
import tempfile
from rest_framework.decorators import api_view
from rest_framework.response import Response
import sys
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from services.ollama_service import analyze_image, check_health
from services.rule_engine import analyze_rules

@api_view(['GET'])
def health_check(request):
    ollama_status = "connected" if check_health() else "disconnected"
    return Response({
        "status": "healthy",
        "ollama": ollama_status
    })

@api_view(['POST'])
def analyze_road(request):
    if 'image' not in request.FILES:
        return Response({"error": "No image provided"}, status=400)
        
    image_file = request.FILES['image']
    
    if image_file.size > 10 * 1024 * 1024:
        return Response({"error": "File size exceeds 10MB"}, status=400)
        
    valid_extensions = ['.jpg', '.jpeg', '.png', '.webp']
    ext = os.path.splitext(image_file.name)[1].lower()
    if ext not in valid_extensions:
        return Response({"error": "Unsupported file format"}, status=400)
        
    fd, temp_path = tempfile.mkstemp(suffix=ext)
    try:
        with os.fdopen(fd, 'wb') as f:
            for chunk in image_file.chunks():
                f.write(chunk)
                
        ai_result = analyze_image(temp_path)
        
        if "error" in ai_result:
            return Response(ai_result, status=500)
            
        final_result = analyze_rules(ai_result)
        
        return Response(final_result)
        
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)
