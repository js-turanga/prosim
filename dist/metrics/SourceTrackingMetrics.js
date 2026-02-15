"use strict";
/**
 * Source Tracking Metrics
 *
 * Sammelt Metriken differenziert nach Source-Stage.
 * Ermöglicht Analyse von Merge-Szenarien (Stage A + B → Stage C).
 *
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SourceTrackingMetrics = void 0;
/**
 * Source Tracking Metrics Collector
 */
class SourceTrackingMetrics {
    sourceData = new Map();
    startTime = 0;
    /**
     * Startet Tracking
     */
    start(timestamp) {
        this.startTime = timestamp;
    }
    /**
     * Registriert Enqueue-Event
     */
    recordEnqueue(entity, timestamp) {
        if (!entity.sourceStage)
            return;
        const data = this.getOrCreateSourceData(entity.sourceStage);
        data.totalEnqueued++;
        data.lastEnqueueTime = timestamp;
        data.enqueueTimestamps.set(entity.id, timestamp);
    }
    /**
     * Registriert Dequeue-Event
     */
    recordDequeue(entity, timestamp) {
        if (!entity.sourceStage)
            return;
        const data = this.getOrCreateSourceData(entity.sourceStage);
        data.totalDequeued++;
        data.lastDequeueTime = timestamp;
        // Berechne Wait Time
        const enqueueTime = data.enqueueTimestamps.get(entity.id);
        if (enqueueTime) {
            const waitTime = timestamp - enqueueTime;
            data.waitTimes.push(waitTime);
            data.totalWaitTime += waitTime;
            data.enqueueTimestamps.delete(entity.id);
        }
    }
    /**
     * Sammelt aktuelle Metriken für Queue
     */
    collect(queue, currentTime) {
        // Update current queue lengths
        const entitiesBySource = this.groupEntitiesBySource(queue.getEntities());
        for (const [source, entities] of entitiesBySource) {
            const data = this.getOrCreateSourceData(source);
            data.currentQueueLength = entities.length;
        }
        // Calculate metrics
        const sourceMetrics = new Map();
        for (const [source, data] of this.sourceData) {
            sourceMetrics.set(source, this.calculateSourceMetrics(source, data, currentTime));
        }
        // Calculate fairness
        return this.calculateAggregatedMetrics(sourceMetrics, currentTime);
    }
    /**
     * Berechnet Metriken für eine Source
     */
    calculateSourceMetrics(source, data, currentTime) {
        const duration = currentTime - this.startTime;
        const throughput = duration > 0 ? data.totalDequeued / duration : 0;
        const avgWaitTime = data.waitTimes.length > 0
            ? data.totalWaitTime / data.waitTimes.length
            : 0;
        const minWaitTime = data.waitTimes.length > 0
            ? Math.min(...data.waitTimes)
            : 0;
        const maxWaitTime = data.waitTimes.length > 0
            ? Math.max(...data.waitTimes)
            : 0;
        const starvationTime = data.lastDequeueTime
            ? currentTime - data.lastDequeueTime
            : currentTime - this.startTime;
        return {
            sourceStage: source,
            currentQueueLength: data.currentQueueLength,
            totalEnqueued: data.totalEnqueued,
            totalDequeued: data.totalDequeued,
            averageWaitTime: avgWaitTime,
            minWaitTime,
            maxWaitTime,
            totalWaitTime: data.totalWaitTime,
            throughput,
            lastEnqueueTime: data.lastEnqueueTime,
            lastDequeueTime: data.lastDequeueTime,
            starvationTime,
            fairnessRatio: 0 // Wird in aggregated berechnet
        };
    }
    /**
     * Berechnet aggregierte Metriken
     */
    calculateAggregatedMetrics(sourceMetrics, currentTime) {
        const sources = Array.from(sourceMetrics.values());
        const totalThroughput = sources.reduce((sum, s) => sum + s.throughput, 0);
        const expectedShare = sources.length > 0 ? 1 / sources.length : 0;
        // Berechne Fairness Ratios
        for (const metrics of sources) {
            const actualShare = totalThroughput > 0 ? metrics.throughput / totalThroughput : 0;
            metrics.fairnessRatio = expectedShare > 0 ? actualShare / expectedShare : 0;
        }
        // Jain's Fairness Index: (sum of x_i)^2 / (n * sum of x_i^2)
        const sumThroughput = sources.reduce((sum, s) => sum + s.throughput, 0);
        const sumSquaredThroughput = sources.reduce((sum, s) => sum + s.throughput ** 2, 0);
        const fairnessIndex = sumSquaredThroughput > 0
            ? (sumThroughput ** 2) / (sources.length * sumSquaredThroughput)
            : 1;
        // Find dominant source
        const dominant = sources.reduce((max, s) => s.throughput > max.throughput ? s : max, sources[0] || { throughput: 0, sourceStage: '' });
        // Find starved sources (no dequeue in last 60 seconds)
        const starvedSources = sources
            .filter(s => s.starvationTime > 60)
            .map(s => s.sourceStage);
        return {
            sources: sourceMetrics,
            totalSources: sources.length,
            fairnessIndex,
            dominantSource: dominant.sourceStage || undefined,
            starvedSources,
            totalThroughput,
            averageFairness: sources.reduce((sum, s) => sum + s.fairnessRatio, 0) / sources.length
        };
    }
    /**
     * Gruppiert Entities nach Source
     */
    groupEntitiesBySource(entities) {
        const groups = new Map();
        for (const entity of entities) {
            if (!entity.sourceStage)
                continue;
            if (!groups.has(entity.sourceStage)) {
                groups.set(entity.sourceStage, []);
            }
            groups.get(entity.sourceStage).push(entity);
        }
        return groups;
    }
    /**
     * Holt oder erstellt Source Data
     */
    getOrCreateSourceData(source) {
        if (!this.sourceData.has(source)) {
            this.sourceData.set(source, {
                currentQueueLength: 0,
                totalEnqueued: 0,
                totalDequeued: 0,
                waitTimes: [],
                totalWaitTime: 0,
                enqueueTimestamps: new Map(),
                lastEnqueueTime: undefined,
                lastDequeueTime: undefined
            });
        }
        return this.sourceData.get(source);
    }
    /**
     * Reset aller Metriken
     */
    reset() {
        this.sourceData.clear();
        this.startTime = 0;
    }
    /**
     * Gibt detaillierte Source-Analyse zurück
     */
    getSourceAnalysis(currentTime) {
        const metrics = Array.from(this.sourceData.entries()).map(([source, data]) => ({
            source,
            metrics: this.calculateSourceMetrics(source, data, currentTime)
        }));
        // Sortiere nach Throughput
        metrics.sort((a, b) => b.metrics.throughput - a.metrics.throughput);
        // Identifiziere Probleme
        const problems = [];
        for (const { source, metrics: m } of metrics) {
            if (m.starvationTime > 60) {
                problems.push({
                    source,
                    type: 'STARVATION',
                    severity: m.starvationTime > 300 ? 'HIGH' : 'MEDIUM',
                    description: `No dequeue for ${m.starvationTime.toFixed(0)}s`
                });
            }
            if (m.fairnessRatio < 0.5) {
                problems.push({
                    source,
                    type: 'UNFAIRNESS',
                    severity: m.fairnessRatio < 0.25 ? 'HIGH' : 'MEDIUM',
                    description: `Only ${(m.fairnessRatio * 100).toFixed(0)}% of expected share`
                });
            }
        }
        return {
            timestamp: currentTime,
            sources: metrics,
            problems,
            recommendations: this.generateRecommendations(metrics, problems)
        };
    }
    /**
     * Generiert Empfehlungen
     */
    generateRecommendations(metrics, problems) {
        const recommendations = [];
        if (problems.some(p => p.type === 'STARVATION')) {
            recommendations.push('Enable AGING reprioritization to prevent starvation');
            recommendations.push('Consider increasing priority for starved sources');
        }
        if (problems.some(p => p.type === 'UNFAIRNESS')) {
            recommendations.push('Implement Round-Robin or Weighted Fair Queuing');
            recommendations.push('Add separate capacity reservations per source');
        }
        const highThroughputSources = metrics.filter(m => m.metrics.throughput > (metrics[0]?.metrics.throughput ?? 0) * 0.7);
        if (highThroughputSources.length === 1) {
            recommendations.push(`Source '${highThroughputSources[0]?.source}' dominates - consider load balancing`);
        }
        return recommendations;
    }
}
exports.SourceTrackingMetrics = SourceTrackingMetrics;
//# sourceMappingURL=SourceTrackingMetrics.js.map