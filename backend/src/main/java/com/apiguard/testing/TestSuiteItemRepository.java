package com.apiguard.testing;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;

import java.util.List;

public interface TestSuiteItemRepository extends JpaRepository<TestSuiteItem, String> {
    List<TestSuiteItem> findByTestSuiteIdOrderByExecutionOrderAsc(String testSuiteId);

    @Modifying
    void deleteByTestSuiteId(String testSuiteId);
}
