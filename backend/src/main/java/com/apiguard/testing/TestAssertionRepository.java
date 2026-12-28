package com.apiguard.testing;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;

import java.util.List;

public interface TestAssertionRepository extends JpaRepository<TestAssertion, String> {
    List<TestAssertion> findByTestCaseIdOrderByCreatedAtAsc(String testCaseId);

    @Modifying
    void deleteByTestCaseId(String testCaseId);
}
