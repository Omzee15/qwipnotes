package db

import (
	"fmt"
	"os"

	"noteapp/internal/models"

	"github.com/jinzhu/gorm"
	_ "github.com/jinzhu/gorm/dialects/postgres"
)

var (
	DB *gorm.DB
)

// Initialize initializes the database connection
func Initialize() error {
	dbHost := os.Getenv("DB_HOST")
	if dbHost == "" {
		dbHost = "localhost"
	}

	dbPort := os.Getenv("DB_PORT")
	if dbPort == "" {
		dbPort = "5432"
	}

	dbUser := os.Getenv("DB_USER")
	if dbUser == "" {
		dbUser = "pikachu"
	}

	dbPassword := os.Getenv("DB_PASSWORD")
	// Empty password is allowed

	dbName := os.Getenv("DB_NAME")
	if dbName == "" {
		dbName = "noteapp"
	}

	// Create connection string
	dbURI := fmt.Sprintf("host=%s port=%s user=%s dbname=%s sslmode=disable",
		dbHost, dbPort, dbUser, dbName)

	if dbPassword != "" {
		dbURI = fmt.Sprintf("%s password=%s", dbURI, dbPassword)
	}

	// Open connection to database
	db, err := gorm.Open("postgres", dbURI)
	if err != nil {
		return fmt.Errorf("failed to connect to database: %w", err)
	}

	// Set connection pool settings
	db.DB().SetMaxIdleConns(10)
	db.DB().SetMaxOpenConns(100)

	// Enable GORM logging in debug mode
	db.LogMode(true)

	// Auto migrate the schemas
	db.AutoMigrate(
		&models.User{},
		&models.Document{},
		&models.Like{},
		&models.Comment{},
		&models.Follow{},
	)

	DB = db
	return nil
}

// Close closes the database connection
func Close() error {
	if DB != nil {
		return DB.Close()
	}
	return nil
}
