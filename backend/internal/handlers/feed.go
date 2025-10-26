package handlers

import (
	"net/http"

	"noteapp/internal/db"
	"noteapp/internal/middleware"
	"noteapp/internal/models"

	"github.com/gin-gonic/gin"
)

// HandleGetFeed gets the user's feed
func HandleGetFeed(c *gin.Context) {
	user := middleware.GetUser(c)
	if user == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	// Get documents from users in the same field
	var documents []models.Document
	if err := db.DB.
		Joins("JOIN users ON users.id = documents.owner_id").
		Where("(users.field = ? OR documents.owner_id IN (SELECT following_id FROM follows WHERE follower_id = ?)) AND documents.visibility = ?",
			user.Field, user.ID, "public").
		Order("documents.created_at desc").
		Preload("Owner").
		Limit(50).
		Find(&documents).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch feed"})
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
			"owner": gin.H{
				"uuid":         doc.Owner.UUID,
				"username":     doc.Owner.Username,
				"display_name": doc.Owner.DisplayName,
			},
		})
	}

	c.JSON(http.StatusOK, gin.H{"documents": response})
}

// HandleSearch searches for documents and users
func HandleSearch(c *gin.Context) {
	query := c.Query("q")
	searchType := c.Query("type")
	currentUser := middleware.GetUser(c)

	if query == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Search query is required"})
		return
	}

	switch searchType {
	case "document":
		searchDocuments(c, query, currentUser)
	case "user":
		searchUsers(c, query)
	default:
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid search type"})
	}
}

func searchDocuments(c *gin.Context, query string, currentUser *models.User) {
	var documents []models.Document
	dbQuery := db.DB.
		Preload("Owner").
		Where("(title ILIKE ? OR description ILIKE ? OR tags ILIKE ?)",
			"%"+query+"%", "%"+query+"%", "%"+query+"%")

	if currentUser == nil {
		dbQuery = dbQuery.Where("visibility = ?", "public")
	} else {
		dbQuery = dbQuery.Where("visibility = ? OR owner_id = ?", "public", currentUser.ID)
	}

	if err := dbQuery.
		Order("created_at desc").
		Find(&documents).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to search documents"})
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
			"owner": gin.H{
				"uuid":         doc.Owner.UUID,
				"username":     doc.Owner.Username,
				"display_name": doc.Owner.DisplayName,
			},
		})
	}

	c.JSON(http.StatusOK, gin.H{"documents": response})
}

func searchUsers(c *gin.Context, query string) {
	var users []models.User
	if err := db.DB.
		Where("username ILIKE ? OR display_name ILIKE ?", "%"+query+"%", "%"+query+"%").
		Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to search users"})
		return
	}

	var response []gin.H
	for _, user := range users {
		response = append(response, gin.H{
			"uuid":         user.UUID,
			"username":     user.Username,
			"display_name": user.DisplayName,
			"bio":          user.Bio,
			"field":        user.Field,
			"avatar_path":  user.AvatarPath,
		})
	}

	c.JSON(http.StatusOK, gin.H{"users": response})
}
