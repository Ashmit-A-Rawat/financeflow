package com.financeflow.transactionservice.service;

import com.financeflow.transactionservice.entity.Transaction;
import com.financeflow.transactionservice.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TransactionService {

    @Autowired
    private TransactionRepository transactionRepository;

    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAll();
    }

    public Optional<Transaction> getTransactionById(Long id) {
        return transactionRepository.findById(id);
    }

    public Transaction createTransaction(Transaction transaction) {
        return transactionRepository.save(transaction);
    }

    public Transaction updateTransaction(Long id, Transaction transactionDetails) {
        Optional<Transaction> optionalTransaction = transactionRepository.findById(id);
        if (optionalTransaction.isPresent()) {
            Transaction transaction = optionalTransaction.get();
            transaction.setAmount(transactionDetails.getAmount());
            transaction.setDescription(transactionDetails.getDescription());
            transaction.setType(transactionDetails.getType());
            transaction.setCategory(transactionDetails.getCategory());
            transaction.setUserId(transactionDetails.getUserId());
            return transactionRepository.save(transaction);
        }
        return null;
    }

    public boolean deleteTransaction(Long id) {
        if (transactionRepository.existsById(id)) {
            transactionRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public List<Transaction> getTransactionsByUserId(Long userId) {
        return transactionRepository.findByUserId(userId);
    }

    public List<Transaction> getUserTransactions(Long userId) {
        return transactionRepository.findByUserId(userId);
    }

    public Double calculateUserBalance(Long userId) {
        List<Transaction> transactions = transactionRepository.findByUserId(userId);
        double balance = 0.0;
        for (Transaction transaction : transactions) {
            if ("CREDIT".equalsIgnoreCase(transaction.getType())) {
                balance += transaction.getAmount();
            } else if ("DEBIT".equalsIgnoreCase(transaction.getType())) {
                balance -= transaction.getAmount();
            }
        }
        return balance;
    }

    public List<Transaction> getTransactionsByCategory(Long userId, String category) {
        return transactionRepository.findByUserIdAndCategory(userId, category);
    }
}