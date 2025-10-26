package router

import (
	"noteapp/internal/handlers"
	"noteapp/internal/middleware"

	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
)

// Initialize sets up all routes and returns the router
func Initialize() *gin.Engine {
	// Create a new logger
	logger, _ := zap.NewProduction()
	defer logger.Sync()
	sugar := logger.Sugar()

	// Create Gin router
	r := gin.New() // Use gin.New() instead of gin.Default() to avoid default logger

	// Set trusted proxies
	r.SetTrustedProxies(nil)

	// Add middleware
	r.Use(gin.Recovery())                            // Recovery middleware
	r.Use(middleware.CORSMiddleware())               // CORS middleware
	r.Use(middleware.RequestLoggerMiddleware(sugar)) // Request logging middleware

	// API v1 group
	v1 := r.Group("/api/v1")
	{
		// Auth routes
		auth := v1.Group("/auth")
		{
			auth.POST("/register", handlers.HandleRegister)
			auth.POST("/login", handlers.HandleLogin)
		}

		// User routes
		users := v1.Group("/users")
		{
			users.PUT("/me", middleware.JWTAuthMiddleware(), handlers.HandleUpdateProfile)
			users.POST("/me/avatar", middleware.JWTAuthMiddleware(), handlers.HandleUploadAvatar)
			users.GET("/:uuid/documents", handlers.HandleGetUserDocuments)
		}

		// Document routes
		docs := v1.Group("/documents")
		{
			docs.POST("", middleware.JWTAuthMiddleware(), handlers.HandleUploadDocument)
			docs.GET("/:uuid", handlers.HandleGetDocument)
			docs.GET("/:uuid/file", handlers.HandleGetDocumentFile)
			docs.DELETE("/:uuid", middleware.JWTAuthMiddleware(), handlers.HandleDeleteDocument)
			docs.PUT("/:uuid", middleware.JWTAuthMiddleware(), handlers.HandleUpdateDocument)
		}

		// Feed and search routes
		v1.GET("/feed", middleware.JWTAuthMiddleware(), handlers.HandleGetFeed)
		v1.GET("/search", handlers.HandleSearch)
	}

	return r
}
