package com.apiguard.incident;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IncidentTimelineRepository extends JpaRepository<IncidentTimelineEvent, String> {
    List<IncidentTimelineEvent> findByIncidentIdOrderByCreatedAtAsc(String incidentId);
}
