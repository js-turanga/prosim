"use strict";
/**
 * Results Exporter
 *
 * Exportiert Simulationsergebnisse in verschiedene Formate.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResultsExporter = void 0;
class ResultsExporter {
    /**
     * Exportiert Ergebnisse als JSON
     */
    toJSON(results, pretty = true) {
        const resultsAny = results;
        const exportData = {
            summary: {
                throughput: results.systemMetrics.throughput,
                averageLeadTime: results.systemMetrics.averageLeadTime,
                averageCycleTime: results.systemMetrics.averageCycleTime,
                totalWIP: results.systemMetrics.totalWIP,
                constraintUtilization: results.systemMetrics.constraintUtilization,
                totalCost: results.systemMetrics.totalCost,
                simulationDuration: resultsAny.simulationDuration,
                warmupDuration: resultsAny.warmupDuration,
                totalEvents: resultsAny.totalEvents,
                completedEntities: resultsAny.completedEntities?.length || (results.entities && results.entities.length) || 0
            },
            systemMetrics: results.systemMetrics,
            stageMetrics: Array.from(results.stageMetrics.entries()).map(([id, metrics]) => ({
                stageId: id,
                ...metrics
            })),
            queueMetrics: Array.from(results.queueMetrics.entries()).map(([id, metrics]) => ({
                queueId: id,
                ...metrics
            })),
            resourceMetrics: Array.from(results.resourceMetrics.entries()).map(([id, metrics]) => ({
                resourceId: id,
                ...metrics
            })),
            entities: (resultsAny.completedEntities || results.entities || []).map((e) => this.entityToJSON(e))
        };
        return pretty
            ? JSON.stringify(exportData, null, 2)
            : JSON.stringify(exportData);
    }
    /**
     * Exportiert Ergebnisse als CSV (Summary)
     */
    toCSVSummary(results) {
        const lines = [];
        // Header
        lines.push('Metric,Value,Unit');
        // System Metrics
        lines.push(`Throughput,${results.systemMetrics.throughput.toFixed(2)},entities/hour`);
        lines.push(`Average Lead Time,${(results.systemMetrics.averageLeadTime / 60).toFixed(2)},minutes`);
        lines.push(`Average Cycle Time,${(results.systemMetrics.averageCycleTime / 60).toFixed(2)},minutes`);
        lines.push(`Total WIP,${results.systemMetrics.totalWIP.toFixed(2)},entities`);
        lines.push(`Constraint Utilization,${(results.systemMetrics.constraintUtilization * 100).toFixed(1)},percent`);
        lines.push(`Total Cost,${results.systemMetrics.totalCost.toFixed(2)},currency`);
        const resultsAny = results;
        const entityCount = resultsAny.completedEntities?.length || (results.entities && results.entities.length) || 0;
        lines.push(`Completed Entities,${entityCount},count`);
        lines.push(`Total Events,${resultsAny.totalEvents || 0},count`);
        lines.push(`Simulation Duration,${((resultsAny.simulationDuration || 0) / 60).toFixed(2)},minutes`);
        // Preemption Stats
        if (results.systemMetrics.totalInterrupts > 0) {
            lines.push(`Total Interrupts,${results.systemMetrics.totalInterrupts},count`);
            lines.push(`Context Switch Overhead,${results.systemMetrics.contextSwitchOverhead.toFixed(2)},percent`);
            lines.push(`Preemption Rate,${results.systemMetrics.preemptionRate.toFixed(2)},percent`);
        }
        // Reprioritization Stats
        if (results.systemMetrics.totalReprioritizations > 0) {
            lines.push(`Total Reprioritizations,${results.systemMetrics.totalReprioritizations},count`);
            lines.push(`Reprioritization Overhead,${results.systemMetrics.reprioritizationOverhead.toFixed(2)},percent`);
        }
        return lines.join('\n');
    }
    /**
     * Exportiert Entity-Details als CSV
     */
    toCSVEntities(results) {
        const lines = [];
        // Header
        lines.push('EntityID,Type,Priority,ArrivalTime,CompletionTime,LeadTime,CycleTime,QueueTime,ProcessingTime,FlowEfficiency,Interrupts,Rework');
        // Data
        const resultsAny = results;
        const entities = resultsAny.completedEntities || results.entities;
        for (const entity of entities) {
            const stats = entity.getStatistics(0);
            const completionTime = entity.history.find((e) => e.eventType === 'COMPLETED')?.timestamp || 0;
            lines.push([
                entity.id,
                entity.type,
                entity.priority,
                entity.arrivalTime,
                completionTime,
                stats.leadTime,
                stats.cycleTime,
                stats.totalQueueTime,
                stats.totalProcessingTime,
                (stats.flowEfficiency * 100).toFixed(2),
                entity.interruptCount,
                stats.reworkCount
            ].join(','));
        }
        return lines.join('\n');
    }
    /**
     * Exportiert Stage-Metriken als CSV
     */
    toCSVStages(results) {
        const lines = [];
        // Header
        lines.push('StageID,Throughput,AvgQueueTime,AvgProcessingTime,Utilization,WIPLevel,EntitiesProcessed,ReworkCount,PreemptionCount');
        // Data
        for (const [stageId, metrics] of results.stageMetrics) {
            lines.push([
                stageId,
                metrics.throughput.toFixed(2),
                (metrics.averageQueueTime / 60).toFixed(2),
                (metrics.averageProcessingTime / 60).toFixed(2),
                (metrics.utilization * 100).toFixed(1),
                metrics.wipLevel.toFixed(2),
                metrics.entitiesProcessed,
                metrics.reworkCount,
                metrics.preemptionCount
            ].join(','));
        }
        return lines.join('\n');
    }
    /**
     * Exportiert Resource-Metriken als CSV
     */
    toCSVResources(results) {
        const lines = [];
        // Header
        lines.push('ResourceID,Utilization,TotalAllocations,AvgAllocationTime,IdleTime,TotalCost');
        // Data
        for (const [resourceId, metrics] of results.resourceMetrics) {
            lines.push([
                resourceId,
                (metrics.utilization * 100).toFixed(1),
                metrics.totalAllocations,
                (metrics.averageAllocationTime / 60).toFixed(2),
                (metrics.idleTime / 60).toFixed(2),
                metrics.totalCost.toFixed(2)
            ].join(','));
        }
        return lines.join('\n');
    }
    /**
     * Exportiert Time-Series-Daten als CSV
     */
    toCSVTimeSeries(results) {
        const lines = [];
        // Header
        lines.push('Timestamp,TotalWIP');
        // Data
        const resultsAny = results;
        for (const sample of resultsAny.samples || []) {
            lines.push(`${sample.timestamp},${sample.systemMetrics.totalWIP}`);
        }
        return lines.join('\n');
    }
    /**
     * Exportiert als HTML-Report
     */
    toHTML(results) {
        const resultsAny = results;
        const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Simulation Results Report</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 10px;
            margin-bottom: 30px;
        }
        .header h1 {
            margin: 0 0 10px 0;
        }
        .header p {
            margin: 0;
            opacity: 0.9;
        }
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .metric-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .metric-card h3 {
            margin: 0 0 10px 0;
            color: #666;
            font-size: 14px;
            font-weight: 500;
        }
        .metric-card .value {
            font-size: 32px;
            font-weight: bold;
            color: #333;
        }
        .metric-card .unit {
            font-size: 14px;
            color: #999;
            margin-left: 5px;
        }
        table {
            width: 100%;
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            border-collapse: collapse;
        }
        th {
            background: #667eea;
            color: white;
            padding: 15px;
            text-align: left;
            font-weight: 500;
        }
        td {
            padding: 12px 15px;
            border-bottom: 1px solid #eee;
        }
        tr:hover {
            background: #f9f9f9;
        }
        .section {
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            margin-bottom: 30px;
        }
        .section h2 {
            margin: 0 0 20px 0;
            color: #333;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>📊 Simulation Results Report</h1>
        <p>Generated: ${new Date().toLocaleString()}</p>
    </div>
    
    <div class="metrics-grid">
        <div class="metric-card">
            <h3>Throughput</h3>
            <div class="value">${results.systemMetrics.throughput.toFixed(2)}<span class="unit">/ hour</span></div>
        </div>
        <div class="metric-card">
            <h3>Avg Lead Time</h3>
            <div class="value">${(results.systemMetrics.averageLeadTime / 60).toFixed(2)}<span class="unit">min</span></div>
        </div>
        <div class="metric-card">
            <h3>Total WIP</h3>
            <div class="value">${results.systemMetrics.totalWIP.toFixed(2)}<span class="unit">entities</span></div>
        </div>
        <div class="metric-card">
            <h3>Constraint Utilization</h3>
            <div class="value">${(results.systemMetrics.constraintUtilization * 100).toFixed(1)}<span class="unit">%</span></div>
        </div>
        <div class="metric-card">
            <h3>Completed Entities</h3>
            <div class="value">${resultsAny.completedEntities?.length || results.entities.length}<span class="unit">total</span></div>
        </div>
        <div class="metric-card">
            <h3>Total Cost</h3>
            <div class="value">$${results.systemMetrics.totalCost.toFixed(0)}</div>
        </div>
    </div>
    
    <div class="section">
        <h2>Stage Performance</h2>
        <table>
            <thead>
                <tr>
                    <th>Stage</th>
                    <th>Throughput</th>
                    <th>Utilization</th>
                    <th>Avg Queue Time</th>
                    <th>Entities Processed</th>
                </tr>
            </thead>
            <tbody>
                ${Array.from(results.stageMetrics.entries()).map(([id, m]) => `
                <tr>
                    <td>${id}</td>
                    <td>${m.throughput.toFixed(2)} / hour</td>
                    <td>${(m.utilization * 100).toFixed(1)}%</td>
                    <td>${(m.averageQueueTime / 60).toFixed(2)} min</td>
                    <td>${m.entitiesProcessed}</td>
                </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
    
    <div class="section">
        <h2>Resource Utilization</h2>
        <table>
            <thead>
                <tr>
                    <th>Resource</th>
                    <th>Utilization</th>
                    <th>Allocations</th>
                    <th>Idle Time</th>
                    <th>Cost</th>
                </tr>
            </thead>
            <tbody>
                ${Array.from(results.resourceMetrics.entries()).map(([id, m]) => `
                <tr>
                    <td>${id}</td>
                    <td>${(m.utilization * 100).toFixed(1)}%</td>
                    <td>${m.totalAllocations}</td>
                    <td>${(m.idleTime / 60).toFixed(2)} min</td>
                    <td>$${m.totalCost.toFixed(2)}</td>
                </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
</body>
</html>
    `.trim();
        return html;
    }
    /**
     * Konvertiert Entity zu JSON
     */
    entityToJSON(entity) {
        const stats = entity.getStatistics(0);
        return {
            id: entity.id,
            type: entity.type,
            priority: entity.priority,
            arrivalTime: entity.arrivalTime,
            statistics: stats,
            attributes: Object.fromEntries(entity.attributes),
            interruptCount: entity.interruptCount,
            priorityChanges: entity.priorityHistory.length - 1,
            events: entity.history.length
        };
    }
    /**
     * Speichert Ergebnisse in Datei (Node.js)
     */
    async saveToFile(results, filePath, format) {
        // In Node.js würde hier fs.writeFile verwendet werden
        throw new Error('File saving requires Node.js fs module');
    }
}
exports.ResultsExporter = ResultsExporter;
//# sourceMappingURL=ResultsExporter.js.map