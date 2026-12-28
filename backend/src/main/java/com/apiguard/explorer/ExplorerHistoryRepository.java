package com.apiguard.explorer;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExplorerHistoryRepository extends JpaRepository<ExplorerHistory, String> {
    Page<ExplorerHistory> findByWorkspaceIdOrderByExecutedAtDesc(String workspaceId, Pageable pageable);
    List<ExplorerHistory> findByCollectionIdAndWorkspaceIdOrderByExecutedAtDesc(String collectionId, String workspaceId);
}
