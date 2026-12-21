from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UploadedImage

# 1. User Serializer (For Registration)
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'password', 'email')
        extra_kwargs = {'password': {'write_only': True}}

    def validate_email(self, value):
        email = value.strip().lower()
        if email and User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return email

    def validate_password(self, value):
        from django.contrib.auth.password_validation import validate_password

        validate_password(value)
        return value

    def create(self, validated_data):
        # We must hash the password properly
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password']
        )
        return user

# 2. Image Serializer (For Upload and Display)
class ImageSerializer(serializers.ModelSerializer):
    username = serializers.ReadOnlyField(source='user.username')

    class Meta:
        model = UploadedImage
        fields = ('id', 'username', 'image', 'uploaded_at', 'is_safe', 'confidence_score', 'ai_tags')
        read_only_fields = ('is_safe', 'confidence_score', 'ai_tags', 'uploaded_at')

    def validate_image(self, image):
        max_size = 10 * 1024 * 1024
        if image.size > max_size:
            raise serializers.ValidationError('Image must be 10 MB or smaller.')
        return image
