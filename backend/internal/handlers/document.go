package handlers

import (
	"net/http"
	"strconv"

	"noteapp/internal/db"
	"noteapp/internal/middleware"
	"noteapp/internal/models"

	"github.com/gin-gonic/gin"
)

// UploadDocumentRequest represents the document upload request
type UploadDocumentRequest struct {
	Title            string `form:"title" binding:"required"`
	Description      string `form:"description"`
	Visibility       string `form:"visibility" binding:"required,oneof=public private"`
	Tags             string `form:"tags"`
	OriginalFileName string `form:"fileName" binding:"required"`
	FilePath         string `form:"filePath" binding:"required"`
	FileHash         string `form:"fileHash" binding:"required"`
	MimeType         string `form:"mimeType" binding:"required"`
	SizeBytes        string `form:"sizeBytes" binding:"required"` // Changed to string for FormData compatibility
}

// UpdateDocumentRequest represents the document update request
type UpdateDocumentRequest struct {
	Title       string `json:"title"`
	Description string `json:"description"`
	Visibility  string `json:"visibility" binding:"omitempty,oneof=public private"`
	Tags        string `json:"tags"`
}

// HandleUploadDocument handles document metadata upload
func HandleUploadDocument(c *gin.Context) {
	user := middleware.GetUser(c)
	if user == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var req UploadDocumentRequest
	if err := c.ShouldBind(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Convert SizeBytes from string to int64
	sizeBytes, err := strconv.ParseInt(req.SizeBytes, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid file size"})
		return
	}

	// Create new document in database
	document := models.Document{
		OwnerID:          user.ID,
		Title:            req.Title,
		Description:      req.Description,
		OriginalFileName: req.OriginalFileName,
		FilePath:         req.FilePath,
		FileHash:         req.FileHash,
		MimeType:         req.MimeType,
		SizeBytes:        sizeBytes, // Use the converted int64 value
		Visibility:       req.Visibility,
		Tags:             req.Tags,
	}

	if err := db.DB.Create(&document).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create document record"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"uuid":              document.UUID,
		"title":             document.Title,
		"description":       document.Description,
		"original_filename": document.OriginalFileName,
		"file_path":         document.FilePath,
		"file_hash":         document.FileHash,
		"mime_type":         document.MimeType,
		"size_bytes":        document.SizeBytes,
		"visibility":        document.Visibility,
		"tags":              document.Tags,
		"created_at":        document.CreatedAt,
	})
}

// HandleGetDocument gets document metadata
func HandleGetDocument(c *gin.Context) {
	uuid := c.Param("uuid")
	currentUser := middleware.GetUser(c)

	var document models.Document
	if err := db.DB.Preload("Owner").Where("uuid = ?", uuid).First(&document).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Document not found"})
		return
	}

	if document.Visibility == "private" && (currentUser == nil || currentUser.ID != document.OwnerID) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"uuid":              document.UUID,
		"title":             document.Title,
		"description":       document.Description,
		"original_filename": document.OriginalFileName,
		"mime_type":         document.MimeType,
		"size_bytes":        document.SizeBytes,
		"visibility":        document.Visibility,
		"tags":              document.Tags,
		"created_at":        document.CreatedAt,
		"owner": gin.H{
			"uuid":         document.Owner.UUID,
			"username":     document.Owner.Username,
			"display_name": document.Owner.DisplayName,
		},
	})
}

// HandleGetDocumentFile returns document file metadata
func HandleGetDocumentFile(c *gin.Context) {
	uuid := c.Param("uuid")
	currentUser := middleware.GetUser(c)

	var document models.Document
	if err := db.DB.Where("uuid = ?", uuid).First(&document).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Document not found"})
		return
	}

	if document.Visibility == "private" && (currentUser == nil || currentUser.ID != document.OwnerID) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"file_path":         document.FilePath,
		"file_hash":         document.FileHash,
		"original_filename": document.OriginalFileName,
		"mime_type":         document.MimeType,
	})
}

// HandleUpdateDocument updates document metadata
func HandleUpdateDocument(c *gin.Context) {
	uuid := c.Param("uuid")
	currentUser := middleware.GetUser(c)
	if currentUser == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var document models.Document
	if err := db.DB.Where("uuid = ?", uuid).First(&document).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Document not found"})
		return
	}

	if currentUser.ID != document.OwnerID {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	var req UpdateDocumentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updates := models.Document{
		Title:       req.Title,
		Description: req.Description,
		Visibility:  req.Visibility,
		Tags:        req.Tags,
	}

	if err := db.DB.Model(&document).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update document"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"uuid":              document.UUID,
		"title":             document.Title,
		"description":       document.Description,
		"original_filename": document.OriginalFileName,
		"mime_type":         document.MimeType,
		"size_bytes":        document.SizeBytes,
		"visibility":        document.Visibility,
		"tags":              document.Tags,
		"updated_at":        document.UpdatedAt,
	})
}

// HandleDeleteDocument deletes a document
func HandleDeleteDocument(c *gin.Context) {
	uuid := c.Param("uuid")
	currentUser := middleware.GetUser(c)
	if currentUser == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var document models.Document
	if err := db.DB.Where("uuid = ?", uuid).First(&document).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Document not found"})
		return
	}

	if currentUser.ID != document.OwnerID {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	// Since files are stored locally in frontend, no need to delete from disk

	// Delete from database
	if err := db.DB.Delete(&document).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete document record"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Document deleted successfully"})
}
