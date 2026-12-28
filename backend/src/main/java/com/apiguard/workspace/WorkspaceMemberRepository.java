package com.apiguard.workspace;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorkspaceMemberRepository extends JpaRepository<WorkspaceMember, String> {
    List<WorkspaceMember> findByUserId(String userId);
    List<WorkspaceMember> findByWorkspaceIdOrderByJoinedAtAsc(String workspaceId);
    Optional<WorkspaceMember> findByWorkspaceIdAndUserId(String workspaceId, String userId);
    boolean existsByWorkspaceIdAndUserId(String workspaceId, String userId);
    long countByWorkspaceId(String workspaceId);
    Optional<WorkspaceMember> findFirstByUserIdOrderByJoinedAtAsc(String userId);
}
