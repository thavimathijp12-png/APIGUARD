package com.apiguard.explorer;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ExplorerCollectionRepository extends JpaRepository<ExplorerCollection, String> {
    List<ExplorerCollection> findByWorkspaceIdOrderByCreatedAtDesc(String workspaceId);
    Optional<ExplorerCollection> findByIdAndWorkspaceId(String id, String workspaceId);
}
