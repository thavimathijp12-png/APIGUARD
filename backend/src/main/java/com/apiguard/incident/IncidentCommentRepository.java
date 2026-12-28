package com.apiguard.incident;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IncidentCommentRepository extends JpaRepository<IncidentComment, String> {
    List<IncidentComment> findByIncidentIdOrderByCreatedAtAsc(String incidentId);
}
