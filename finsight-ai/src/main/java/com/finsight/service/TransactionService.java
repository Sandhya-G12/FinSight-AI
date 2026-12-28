package com.finsight.service;

import com.finsight.model.Transaction;
import com.finsight.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository repository;

    public TransactionService(TransactionRepository repository) {
        this.repository = repository;
    }

    public Transaction save(Transaction transaction) {
        return repository.save(transaction);
    }

    public List<Transaction> getAll() {
        return repository.findAll();
    }

    public Transaction update(Long id, Transaction transaction) {

        Transaction existing = repository.findById(id)
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                        org.springframework.http.HttpStatus.NOT_FOUND,
                        "Transaction not found"
                ));

        existing.setTitle(transaction.getTitle());
        existing.setCategory(transaction.getCategory());
        existing.setAmount(transaction.getAmount());
        existing.setType(transaction.getType());
        existing.setDate(transaction.getDate());

        return repository.save(existing);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }
}