package models

import (
	"time"

	"github.com/google/uuid"
	"github.com/jinzhu/gorm"
)

// User represents a user in the system
type User struct {
	ID           uint   `gorm:"primary_key"`
	UUID         string `gorm:"type:uuid;unique_index;not null"`
	Username     string `gorm:"unique_index;not null"`
	Email        string `gorm:"unique_index;not null"`
	PasswordHash string `gorm:"not null"`
	DisplayName  string
	Bio          string `gorm:"type:text"`
	Field        string
	AvatarPath   string
	CreatedAt    time.Time `gorm:"not null"`
	UpdatedAt    time.Time `gorm:"not null"`
	Documents    []Document
}

// BeforeCreate will set a UUID rather than numeric ID
func (user *User) BeforeCreate(scope *gorm.Scope) error {
	uuid := uuid.New()
	return scope.SetColumn("UUID", uuid.String())
}

// Document represents a document in the system
type Document struct {
	ID               uint      `gorm:"primary_key"`
	UUID             string    `gorm:"type:uuid;unique_index;not null"`
	OwnerID          uint      `gorm:"not null"`
	Title            string    `gorm:"not null"`
	Description      string    `gorm:"type:text"`
	OriginalFileName string    `gorm:"not null"`
	FilePath         string    `gorm:"not null"`
	FileHash         string    `gorm:"not null"`
	MimeType         string    `gorm:"not null"`
	SizeBytes        int64     `gorm:"not null"`
	Visibility       string    `gorm:"not null;default:'private'"` // private or public
	Tags             string    `gorm:"type:text"`
	CreatedAt        time.Time `gorm:"not null"`
	UpdatedAt        time.Time `gorm:"not null"`
	Owner            User      `gorm:"foreignkey:OwnerID"`
	Likes            []Like
	Comments         []Comment
}

// BeforeCreate will set a UUID rather than numeric ID
func (doc *Document) BeforeCreate(scope *gorm.Scope) error {
	uuid := uuid.New()
	return scope.SetColumn("UUID", uuid.String())
}

// Like represents a like on a document
type Like struct {
	ID         uint      `gorm:"primary_key"`
	UserID     uint      `gorm:"not null"`
	DocumentID uint      `gorm:"not null"`
	CreatedAt  time.Time `gorm:"not null"`
	User       User      `gorm:"foreignkey:UserID"`
	Document   Document  `gorm:"foreignkey:DocumentID"`
}

// Comment represents a comment on a document
type Comment struct {
	ID         uint      `gorm:"primary_key"`
	UserID     uint      `gorm:"not null"`
	DocumentID uint      `gorm:"not null"`
	Content    string    `gorm:"type:text;not null"`
	CreatedAt  time.Time `gorm:"not null"`
	UpdatedAt  time.Time `gorm:"not null"`
	User       User      `gorm:"foreignkey:UserID"`
	Document   Document  `gorm:"foreignkey:DocumentID"`
}

// Follow represents a follow relationship between users
type Follow struct {
	ID          uint      `gorm:"primary_key"`
	FollowerID  uint      `gorm:"not null"`
	FollowingID uint      `gorm:"not null"`
	CreatedAt   time.Time `gorm:"not null"`
	Follower    User      `gorm:"foreignkey:FollowerID"`
	Following   User      `gorm:"foreignkey:FollowingID"`
}
