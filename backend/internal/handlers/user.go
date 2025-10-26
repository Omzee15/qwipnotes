package handlers

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"

	"noteapp/internal/db"
	"noteapp/internal/middleware"
	"noteapp/internal/models"

	"github.com/gin-gonic/gin"
)

// UpdateProfileRequest represents the profile update request body
type UpdateProfileRequest struct {
	DisplayName string `json:"display_name"`
	Bio         string `json:"bio"`
	Field       string `json:"field"`
}

// HandleUpdateProfile handles profile updates
func HandleUpdateProfile(c *gin.Context) {
	user := middleware.GetUser(c)
	if user == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var req UpdateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Update user fields
	updates := models.User{
		DisplayName: req.DisplayName,
		Bio:         req.Bio,
		Field:       req.Field,
	}

	if err := db.DB.Model(user).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update profile"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"user": gin.H{
			"uuid":         user.UUID,
			"username":     user.Username,
			"email":        user.Email,
			"display_name": req.DisplayName,
			"bio":          req.Bio,
			"field":        req.Field,
			"avatar_path":  user.AvatarPath,
		},
	})
}

// HandleUploadAvatar handles avatar upload
func HandleUploadAvatar(c *gin.Context) {
	user := middleware.GetUser(c)
	if user == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	// Get file from request
	file, err := c.FormFile("avatar")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded"})
		return
	}

	// Check file size (max 5MB)
	if file.Size > 5*1024*1024 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File too large (max 5MB)"})
		return
	}

	// Check file type
	contentType := file.Header.Get("Content-Type")
	if !isValidImageType(contentType) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid file type (only images allowed)"})
		return
	}

	// Create user avatars directory if it doesn't exist
	avatarsDir := fmt.Sprintf("/srv/noteapp/files/users/%s/avatars", user.UUID)
	if err := os.MkdirAll(avatarsDir, 0755); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create avatar directory"})
		return
	}

	// Generate file path
	filename := fmt.Sprintf("%s%s", user.UUID, filepath.Ext(file.Filename))
	avatarPath := filepath.Join(avatarsDir, filename)

	// Save file
	if err := c.SaveUploadedFile(file, avatarPath); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save avatar"})
		return
	}

	// Update user's avatar path in database
	relativePath := fmt.Sprintf("/users/%s/avatars/%s", user.UUID, filename)
	if err := db.DB.Model(user).Update("avatar_path", relativePath).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update avatar path"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"avatar_path": relativePath,
	})
}

// HandleGetUserDocuments gets all documents for a user
func HandleGetUserDocuments(c *gin.Context) {
	userUUID := c.Param("uuid")
	currentUser := middleware.GetUser(c)

	var user models.User
	if db.DB.Where("uuid = ?", userUUID).First(&user).RecordNotFound() {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	query := db.DB.Where("owner_id = ?", user.ID)
	if currentUser == nil || currentUser.ID != user.ID {
		query = query.Where("visibility = ?", "public")
	}

	var documents []models.Document
	if err := query.Order("created_at desc").Find(&documents).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch documents"})
		return
	}

	var response []gin.H
	for _, doc := range documents {
		response = append(response, gin.H{
			"uuid":              doc.UUID,
			"title":             doc.Title,
			"description":       doc.Description,
			"original_filename": doc.OriginalFileName,
			"mime_type":         doc.MimeType,
			"size_bytes":        doc.SizeBytes,
			"visibility":        doc.Visibility,
			"tags":              doc.Tags,
			"created_at":        doc.CreatedAt,
		})
	}

	c.JSON(http.StatusOK, gin.H{"documents": response})
}

func isValidImageType(contentType string) bool {
	validTypes := map[string]bool{
		"image/jpeg": true,
		"image/png":  true,
		"image/gif":  true,
	}
	return validTypes[contentType]
}
