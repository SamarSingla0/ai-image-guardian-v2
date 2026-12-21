from rest_framework import generics, permissions
from rest_framework.exceptions import APIException
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.contrib.auth.models import User
from django.http import JsonResponse
from .models import UploadedImage
from .serializers import UserSerializer, ImageSerializer
from .sightengine_utils import ModerationError, check_image_safety


class ModerationUnavailable(APIException):
    status_code = 503
    default_detail = "Image moderation is temporarily unavailable."
    default_code = "moderation_unavailable"


def health_check(request):
    return JsonResponse({"status": "ok"})

# 1. User Registration
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]

# 2. Image Upload Logic
class ImageUploadView(generics.CreateAPIView):
    queryset = UploadedImage.objects.all()
    serializer_class = ImageSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    def perform_create(self, serializer):
        instance = serializer.save(user=self.request.user)
        try:
            is_safe, score, tags = check_image_safety(instance.image.path)
        except ModerationError as exc:
            # Do not leave an unmoderated upload marked safe in the gallery.
            instance.image.delete(save=False)
            instance.delete()
            raise ModerationUnavailable(str(exc)) from exc

        instance.is_safe = is_safe
        instance.confidence_score = score
        instance.ai_tags = tags
        instance.save(update_fields=("is_safe", "confidence_score", "ai_tags"))

# 3. Gallery (List Images)
class UserGalleryView(generics.ListAPIView):
    serializer_class = ImageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UploadedImage.objects.filter(user=self.request.user).order_by('-uploaded_at')

# 4. Dashboard Stats
from rest_framework.views import APIView
class UserStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user_images = UploadedImage.objects.filter(user=request.user)
        return Response({
            "total_uploads": user_images.count(),
            "safe_images": user_images.filter(is_safe=True).count(),
            "flagged_images": user_images.filter(is_safe=False).count()
        })
