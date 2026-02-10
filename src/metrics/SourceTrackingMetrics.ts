/**
 * Source Tracking Metrics
 * 
 * Sammelt Metriken differenziert nach Source-Stage.
 * Ermöglicht Analyse von Merge-Szenarien (Stage A + B → Stage C).
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */

import { Entity } from '../entities/Entity';
import { Queue } from '../queues/Queue';

/**
 * Metriken für eine spezifische Source
 */
export interface SourceMetrics {
  sourceStage: string;
  
  // Queue Metrics
  currentQueueLength: number;
  totalEnqueued: number;
  totalDequeued: number;
  
  // Time Metrics (Sekunden)
  averageWaitTime: number;
  minWaitTime: number;
  maxWaitTime: number;
  totalWaitTime: number;
  
  // Throughput
  throughput: number;  // Entities/Second
  
  // Latest Metrics
  lastEnqueueTime?: number;  // Sekunden
  lastDequeueTime?: number;  // Sekunden
  
  // Fairness Metrics
  starvationTime: number;  // Zeit seit letztem Dequeue (Sekunden)
  fairnessRatio: number;   // Verhältnis zu erwartetem Share (0-1+)
}

/**
 * Aggregierte Metriken über alle Sources
 */
export interface AggregatedSourceMetrics {
  sources: Map<string, SourceMetrics>;
  totalSources: number;
  
  // Fairness Analysis
  fairnessIndex: number;  // 0 (unfair) - 1 (perfekt fair)
  dominantSource?: string;  // Source mit höchstem Throughput
  starvedSources: string[];  // Sources mit Starvation
  
  // Overall Stats
  totalThroughput: number;
  averageFairness: number;
}

/**
 * Source Tracking Metrics Collector
 */
export class SourceTrackingMetrics {
  private sourceData: Map<string, SourceData> = new Map();
  private startTime: number = 0;
  
  /**
   * Startet Tracking
   */
  start(timestamp: number): void {
    this.startTime = timestamp;
  }
  
  /**
   * Registriert Enqueue-Event
   */
  recordEnqueue(entity: Entity, timestamp: number): void {
    if (!entity.sourceStage) return;
    
    const data = this.getOrCreateSourceData(entity.sourceStage);
    data.totalEnqueued++;
    data.lastEnqueueTime = timestamp;
    data.enqueueTimestamps.set(entity.id, timestamp);
  }
  
  /**
   * Registriert Dequeue-Event
   */
  recordDequeue(entity: Entity, timestamp: number): void {
    if (!entity.sourceStage) return;
    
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
  collect(queue: Queue, currentTime: number): AggregatedSourceMetrics {
    // Update current queue lengths
    const entitiesBySource = this.groupEntitiesBySource(queue.getEntities());
    
    for (const [source, entities] of entitiesBySource) {
      const data = this.getOrCreateSourceData(source);
      data.currentQueueLength = entities.length;
    }
    
    // Calculate metrics
    const sourceMetrics = new Map<string, SourceMetrics>();
    
    for (const [source, data] of this.sourceData) {
      sourceMetrics.set(source, this.calculateSourceMetrics(source, data, currentTime));
    }
    
    // Calculate fairness
    return this.calculateAggregatedMetrics(sourceMetrics, currentTime);
  }
  
  /**
   * Berechnet Metriken für eine Source
   */
  private calculateSourceMetrics(
    source: string,
    data: SourceData,
    currentTime: number
  ): SourceMetrics {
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
      fairnessRatio: 0  // Wird in aggregated berechnet
    };
  }
  
  /**
   * Berechnet aggregierte Metriken
   */
  private calculateAggregatedMetrics(
    sourceMetrics: Map<string, SourceMetrics>,
    currentTime: number
  ): AggregatedSourceMetrics {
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
    const dominant = sources.reduce((max, s) => 
      s.throughput > max.throughput ? s : max,
      sources[0] || { throughput: 0, sourceStage: '' }
    );
    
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
  private groupEntitiesBySource(entities: Entity[]): Map<string, Entity[]> {
    const groups = new Map<string, Entity[]>();
    
    for (const entity of entities) {
      if (!entity.sourceStage) continue;
      
      if (!groups.has(entity.sourceStage)) {
        groups.set(entity.sourceStage, []);
      }
      groups.get(entity.sourceStage)!.push(entity);
    }
    
    return groups;
  }
  
  /**
   * Holt oder erstellt Source Data
   */
  private getOrCreateSourceData(source: string): SourceData {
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
    return this.sourceData.get(source)!;
  }
  
  /**
   * Reset aller Metriken
   */
  reset(): void {
    this.sourceData.clear();
    this.startTime = 0;
  }
  
  /**
   * Gibt detaillierte Source-Analyse zurück
   */
  getSourceAnalysis(currentTime: number): SourceAnalysis {
    const metrics = Array.from(this.sourceData.entries()).map(([source, data]) => ({
      source,
      metrics: this.calculateSourceMetrics(source, data, currentTime)
    }));
    
    // Sortiere nach Throughput
    metrics.sort((a, b) => b.metrics.throughput - a.metrics.throughput);
    
    // Identifiziere Probleme
    const problems: SourceProblem[] = [];
    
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
  private generateRecommendations(
    metrics: Array<{ source: string; metrics: SourceMetrics }>,
    problems: SourceProblem[]
  ): string[] {
    const recommendations: string[] = [];
    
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

/**
 * Interne Source-Daten
 */
interface SourceData {
  currentQueueLength: number;
  totalEnqueued: number;
  totalDequeued: number;
  waitTimes: number[];
  totalWaitTime: number;
  enqueueTimestamps: Map<string, number>;
  lastEnqueueTime?: number;
  lastDequeueTime?: number;
}

/**
 * Source Analysis
 */
export interface SourceAnalysis {
  timestamp: number;
  sources: Array<{
    source: string;
    metrics: SourceMetrics;
  }>;
  problems: SourceProblem[];
  recommendations: string[];
}

/**
 * Source Problem
 */
export interface SourceProblem {
  source: string;
  type: 'STARVATION' | 'UNFAIRNESS' | 'BOTTLENECK';
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  description: string;
}
