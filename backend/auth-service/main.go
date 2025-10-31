package main

import (
	"log"
	"os"

	"insurance-portal/auth-service/internal/config"
	"insurance-portal/auth-service/internal/database"
	"insurance-portal/auth-service/internal/handlers"
	"insurance-portal/auth-service/internal/middleware"
	"insurance-portal/auth-service/internal/services"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	// Load environment variables
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using system environment variables")
	}

	// Initialize configuration
	cfg := config.Load()

	// Initialize database
	db, err := database.Initialize(cfg.DatabaseURL)
	if err != nil {
		log.Fatal("Failed to initialize database:", err)
	}

	// Initialize Redis
	redisClient := database.InitializeRedis(cfg.RedisURL)

	// Initialize services
	authService := services.NewAuthService(db, redisClient, cfg)
	otpService := services.NewOTPService(redisClient, cfg)
	notificationService := services.NewNotificationService(cfg)

	// Initialize handlers
	authHandler := handlers.NewAuthHandler(authService, otpService, notificationService)

	// Setup Gin router
	router := gin.Default()

	// Add CORS middleware
	router.Use(middleware.CORSMiddleware())

	// Add logging middleware
	router.Use(gin.Logger())
	router.Use(gin.Recovery())

	// Health check endpoint
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status":  "healthy",
			"service": "auth-service",
		})
	})

	// API routes
	v1 := router.Group("/api/v1")
	{
		auth := v1.Group("/auth")
		{
			auth.POST("/login", authHandler.InitiateLogin)
			auth.POST("/verify-otp", authHandler.VerifyOTP)
			auth.POST("/resend-otp", authHandler.ResendOTP)
			auth.POST("/send-email-otp", authHandler.SendEmailOTP)
			auth.POST("/logout", middleware.AuthMiddleware(cfg.JWTSecret), authHandler.Logout)
		}
	}

	// Start server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Auth service starting on port %s", port)
	if err := router.Run(":" + port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}
