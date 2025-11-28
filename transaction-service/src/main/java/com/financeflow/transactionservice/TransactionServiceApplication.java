package com.financeflow.transactionservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class TransactionServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(TransactionServiceApplication.class, args);
        
        // Custom startup message
        System.out.println("\n" +
            "✅ Transaction Service started successfully!\n" +
            "📍 Server running on: http://localhost:8082\n" +
            "📚 Available Endpoints:\n" +
            "   GET    http://localhost:8082/api/transactions\n" +
            "   GET    http://localhost:8082/api/transactions/{id}\n" +
            "   POST   http://localhost:8082/api/transactions\n" +
            "   PUT    http://localhost:8082/api/transactions/{id}\n" +
            "   DELETE http://localhost:8082/api/transactions/{id}\n" +
            "   GET    http://localhost:8082/api/transactions/user/{userId}\n" +
            "   GET    http://localhost:8082/api/transactions/user/{userId}/balance\n" +
            "   GET    http://localhost:8082/api/transactions/user/{userId}/category/{category}"
        );
    }
}