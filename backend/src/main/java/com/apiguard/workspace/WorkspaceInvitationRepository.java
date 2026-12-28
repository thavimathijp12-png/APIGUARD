package com.apiguard.workspace;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorkspaceInvitationRepository extends JpaRepository<WorkspaceInvitation, String> {
    List<WorkspaceInvitation> findByWorkspaceIdOrderByCreatedAtDesc(String workspaceId);
    Optional<WorkspaceInvitation> findByTokenHash(String tokenHash);
    boolean existsByWorkspaceIdAndEmailIgnoreCaseAndStatus(String workspaceId, String email, String status);
}
