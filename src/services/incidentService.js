import apiClient from './apiClient';
import {
  ANALYTICS_METRICS_BY_RANGE,
  INCIDENT_TEAM_MEMBERS,
  INCIDENT_TREND_BY_RANGE,
  INITIAL_INCIDENTS,
} from '@/data/incidentData';

/**
 * Incident Management service layer (Phase 6).
 *
 * Uses isolated in-memory mock data during Phase 6 — no direct requests to
 * external URLs are made. Each method also maps cleanly to future Spring Boot
 * REST endpoints via the shared Axios apiClient when backend integration begins.
 */

let incidentStore = INITIAL_INCIDENTS.map((item) => ({
  ...item,
  timeline: [...item.timeline],
  comments: [...item.comments],
}));

function clone(val) {
  return JSON.parse(JSON.stringify(val));
}

function addTimelineEntry(incident, type, actor, message) {
  return [
    {
      id: `tl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      type,
      actor,
      message,
      timestamp: new Date().toISOString(),
    },
    ...(incident.timeline || []),
  ];
}

export const incidentService = {
  // Future backend client reference (unused in mock mode)
  client: apiClient,

  async getIncidents() {
    return clone(incidentStore);
  },

  async getIncidentById(id) {
    const found = incidentStore.find((item) => item.id === id);
    return found ? clone(found) : null;
  },

  async createIncident(data) {
    const now = new Date().toISOString();
    const member = INCIDENT_TEAM_MEMBERS.find((m) => m.id === data.assigneeId);
    const nextNum = 2045 + incidentStore.length;
    const newIncident = {
      id: `INC-${nextNum}`,
      title: data.title.trim(),
      description: data.description.trim(),
      affectedApi: data.affectedApi,
      endpointUrl:
        data.endpointUrl ||
        `https://api.apiguardian-demo.internal/v1/${data.affectedApi
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')}`,
      environment: data.environment,
      severity: data.severity,
      status: data.status || 'Open',
      assigneeId: member?.id || 'usr-1',
      assigneeName: member?.name || 'Dinithi Jayawardena',
      relatedCheckId: 'CHK-SIM',
      relatedExecutionId: 'EXE-SIM',
      errorDetails: {
        statusCode: 500,
        message: 'Simulated incident record created manually in Phase 6 demo.',
        sampleResponse: JSON.stringify({ mock: true, status: 'OPENED' }, null, 2),
      },
      createdAt: now,
      updatedAt: now,
      resolutionMinutes: null,
      timeline: [
        {
          id: `tl-${Date.now().toString(36)}`,
          type: 'created',
          actor: 'Thavisha Perera',
          message: `Incident created with severity ${data.severity}.`,
          timestamp: now,
        },
      ],
      comments: [],
    };
    incidentStore = [newIncident, ...incidentStore];
    return clone(newIncident);
  },

  async updateIncident(id, data) {
    const now = new Date().toISOString();
    const member = data.assigneeId
      ? INCIDENT_TEAM_MEMBERS.find((m) => m.id === data.assigneeId)
      : null;

    incidentStore = incidentStore.map((item) => {
      if (item.id !== id) return item;
      let timeline = [...item.timeline];
      if (data.severity && data.severity !== item.severity) {
        timeline = addTimelineEntry(
          { timeline },
          'severity',
          'Thavisha Perera',
          `Severity changed from ${item.severity} to ${data.severity}.`
        );
      }
      if (data.status && data.status !== item.status) {
        timeline = addTimelineEntry(
          { timeline },
          data.status === 'Resolved' ? 'resolved' : 'status',
          'Thavisha Perera',
          `Status changed from ${item.status} to ${data.status}.`
        );
      }
      return {
        ...item,
        ...data,
        assigneeName: member ? member.name : item.assigneeName,
        updatedAt: now,
        timeline,
      };
    });

    return this.getIncidentById(id);
  },

  async assignIncident(id, userId) {
    const member = INCIDENT_TEAM_MEMBERS.find((m) => m.id === userId);
    if (!member) return null;
    const now = new Date().toISOString();

    incidentStore = incidentStore.map((item) =>
      item.id === id
        ? {
            ...item,
            assigneeId: member.id,
            assigneeName: member.name,
            updatedAt: now,
            timeline: addTimelineEntry(
              item,
              'assigned',
              'Thavisha Perera',
              `Reassigned incident to ${member.name}.`
            ),
          }
        : item
    );

    return this.getIncidentById(id);
  },

  async updateIncidentStatus(id, status) {
    const now = new Date().toISOString();
    incidentStore = incidentStore.map((item) =>
      item.id === id
        ? {
            ...item,
            status,
            updatedAt: now,
            resolutionMinutes: status === 'Resolved' ? (item.resolutionMinutes ?? 38) : null,
            timeline: addTimelineEntry(
              item,
              status === 'Resolved' ? 'resolved' : 'status',
              'Thavisha Perera',
              `Status changed from ${item.status} to ${status}.`
            ),
          }
        : item
    );
    return this.getIncidentById(id);
  },

  async addIncidentComment(
    id,
    commentText,
    author = 'Thavisha Perera',
    role = 'Lead Frontend Engineer'
  ) {
    const now = new Date().toISOString();
    const comment = {
      id: `cmt-${Date.now().toString(36)}`,
      author,
      role,
      message: commentText.trim(),
      timestamp: now,
    };

    incidentStore = incidentStore.map((item) =>
      item.id === id
        ? {
            ...item,
            updatedAt: now,
            comments: [comment, ...(item.comments || [])],
            timeline: addTimelineEntry(item, 'comment', author, 'Added an internal comment.'),
          }
        : item
    );

    return this.getIncidentById(id);
  },

  async resolveIncident(id) {
    const now = new Date().toISOString();
    incidentStore = incidentStore.map((item) =>
      item.id === id
        ? {
            ...item,
            status: 'Resolved',
            updatedAt: now,
            resolutionMinutes: item.resolutionMinutes ?? 41,
            timeline: addTimelineEntry(
              item,
              'resolved',
              'Thavisha Perera',
              'Incident marked as Resolved.'
            ),
          }
        : item
    );
    return this.getIncidentById(id);
  },

  async reopenIncident(id) {
    const now = new Date().toISOString();
    incidentStore = incidentStore.map((item) =>
      item.id === id
        ? {
            ...item,
            status: 'Investigating',
            updatedAt: now,
            resolutionMinutes: null,
            timeline: addTimelineEntry(
              item,
              'reopened',
              'Thavisha Perera',
              'Incident reopened and moved to Investigating.'
            ),
          }
        : item
    );
    return this.getIncidentById(id);
  },

  async getIncidentAnalytics(range = '7d') {
    const list = incidentStore;
    const total = list.length;
    const resolved = list.filter((i) => i.status === 'Resolved').length;
    const resolutionRate = total > 0 ? Number(((resolved / total) * 100).toFixed(1)) : 0;

    const apiCounts = {};
    list.forEach((inc) => {
      apiCounts[inc.affectedApi] = (apiCounts[inc.affectedApi] || 0) + 1;
    });
    const mostAffectedApis = Object.entries(apiCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const bySeverity = ['Critical', 'High', 'Medium', 'Low'].map((name) => ({
      name,
      count: list.filter((i) => i.severity === name).length,
    }));

    const byStatus = ['Open', 'Investigating', 'Identified', 'Monitoring', 'Resolved'].map(
      (name) => ({
        name,
        count: list.filter((i) => i.status === name).length,
      })
    );

    return {
      range,
      trend: INCIDENT_TREND_BY_RANGE[range] || INCIDENT_TREND_BY_RANGE['7d'],
      bySeverity,
      byStatus,
      mostAffectedApis,
      resolutionRate,
      ...(ANALYTICS_METRICS_BY_RANGE[range] || ANALYTICS_METRICS_BY_RANGE['7d']),
    };
  },
};

export default incidentService;
