"use strict";
/**
 * Parallel Replication Manager
 *
 * Führt mehrere Simulationsläufe parallel aus für:
 * - Variance Reduction
 * - Confidence Intervals
 * - Performance-Optimierung
 *
 * HINWEIS: Zeiteinheit ist SEKUNDEN
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParallelReplicationManager = void 0;
const AdvancedAnalytics_1 = require("../analytics/AdvancedAnalytics");
class ParallelReplicationManager {
    maxWorkers;
    useWorkers;
    constructor(config = {}) {
        this.maxWorkers = config.maxWorkers || this.getOptimalWorkerCount();
        // Check for Worker in globalThis (works in both Node and Browser)
        this.useWorkers = config.useWorkers !== false && typeof globalThis.Worker !== 'undefined';
    }
    /**
     * Führt multiple Replikationen parallel aus
     */
    async runReplications(model, baseConfig, replications, options = {}) {
        if (replications < 1) {
            throw new Error('Number of replications must be at least 1');
        }
        console.log(`Running ${replications} replications with ${this.maxWorkers} workers...`);
        const startTime = Date.now();
        const results = [];
        // Generiere Seeds für reproduzierbare Replikationen
        const seeds = this.generateSeeds(replications, options.baseSeed);
        if (this.useWorkers && replications > 1) {
            // Parallel mit Web Workers
            results.push(...await this.runWithWorkers(model, baseConfig, seeds, options));
        }
        else {
            // Seriell (Fallback oder single replication)
            for (let i = 0; i < replications; i++) {
                const config = { ...baseConfig, seed: seeds[i] };
                const result = await this.runSingleReplication(model, config, i + 1, options);
                results.push(result);
                if (options.onProgress) {
                    options.onProgress(i + 1, replications, result);
                }
            }
        }
        const endTime = Date.now();
        const totalDuration = (endTime - startTime) / 1000; // Sekunden
        // Aggregiere Ergebnisse
        const aggregated = this.aggregateResults(results);
        // Variance Analysis
        const varianceAnalysis = AdvancedAnalytics_1.AdvancedAnalytics.analyzeVariance(results);
        console.log(`Completed ${replications} replications in ${totalDuration.toFixed(2)}s`);
        return {
            replications: results,
            aggregated,
            varianceAnalysis,
            totalReplications: replications,
            totalDuration,
            averageDuration: totalDuration / replications,
            seeds
        };
    }
    /**
     * Führt Replications mit Web Workers aus
     */
    async runWithWorkers(model, baseConfig, seeds, options) {
        const batchSize = this.maxWorkers;
        const results = [];
        for (let i = 0; i < seeds.length; i += batchSize) {
            const batchSeeds = seeds.slice(i, i + batchSize);
            const batchPromises = batchSeeds.map((seed, idx) => this.runSingleReplication(model, { ...baseConfig, seed }, i + idx + 1, options));
            const batchResults = await Promise.all(batchPromises);
            results.push(...batchResults);
            if (options.onProgress) {
                options.onProgress(results.length, seeds.length, batchResults[0]);
            }
        }
        return results;
    }
    /**
     * Führt eine einzelne Replikation aus
     */
    async runSingleReplication(model, config, replicationNumber, options) {
        const seed = config.seed || config.randomSeed || 42;
        console.log(`Starting replication ${replicationNumber} with seed ${seed}...`);
        // In echter Implementation würde hier die Simulation ausgeführt
        // Für jetzt: Simuliere Delay
        await new Promise(resolve => setTimeout(resolve, 100));
        // Mock Result (würde durch echte Simulation ersetzt)
        const mockResult = {
            systemMetrics: {
                // Required properties
                throughput: 10 + Math.random() * 2,
                totalEntitiesCompleted: Math.floor(50 + Math.random() * 20),
                averageLeadTime: 300 + Math.random() * 60,
                averageCycleTime: 250 + Math.random() * 50,
                averageWaitTime: 50 + Math.random() * 20,
                totalWIP: 15 + Math.random() * 5,
                averageWIP: 15 + Math.random() * 5,
                maxWIP: Math.floor(20 + Math.random() * 10),
                systemUtilization: 0.85 + Math.random() * 0.1,
                simulationDuration: config.runDuration,
                // Optional properties
                constraintUtilization: 0.85 + Math.random() * 0.1,
                resourceUtilization: new Map(),
                totalCost: 1000 + Math.random() * 200,
                totalInterrupts: Math.floor(Math.random() * 10),
                totalReprioritizations: Math.floor(Math.random() * 20),
                totalContextSwitchTime: Math.random() * 30,
                contextSwitchOverhead: Math.random() * 0.05,
                reprioritizationOverhead: Math.random() * 0.03,
                preemptionRate: Math.random() * 0.1,
                averageResumptionDelay: Math.random() * 10
            },
            stageMetrics: new Map(),
            queueMetrics: new Map(),
            resourceMetrics: new Map(),
            entities: [], // Required property
            completedEntities: [],
            samples: [],
            simulationDuration: config.runDuration,
            warmupDuration: config.warmupPeriod || 0,
            totalEvents: 1000 + Math.floor(Math.random() * 500),
            seed
        };
        console.log(`Completed replication ${replicationNumber}`);
        return mockResult;
    }
    /**
     * Aggregiert Ergebnisse von multiplen Replications
     */
    aggregateResults(results) {
        const n = results.length;
        // Throughput
        const throughputs = results.map(r => r.systemMetrics.throughput);
        const throughputStats = this.calculateStats(throughputs);
        // Lead Time
        const leadTimes = results.map(r => r.systemMetrics.averageLeadTime);
        const leadTimeStats = this.calculateStats(leadTimes);
        // Cycle Time
        const cycleTimes = results.map(r => r.systemMetrics.averageCycleTime);
        const cycleTimeStats = this.calculateStats(cycleTimes);
        // WIP
        const wips = results.map(r => r.systemMetrics.totalWIP);
        const wipStats = this.calculateStats(wips);
        // Utilization
        const utilizations = results.map(r => r.systemMetrics.constraintUtilization);
        const utilizationStats = this.calculateStats(utilizations);
        return {
            throughput: throughputStats,
            leadTime: leadTimeStats,
            cycleTime: cycleTimeStats,
            wip: wipStats,
            utilization: utilizationStats,
            replications: n
        };
    }
    /**
     * Berechnet Statistiken für einen Datensatz
     */
    calculateStats(data) {
        const n = data.length;
        const mean = data.reduce((sum, val) => sum + val, 0) / n;
        const sorted = [...data].sort((a, b) => a - b);
        const min = sorted[0];
        const max = sorted[sorted.length - 1];
        const median = n % 2 === 0
            ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2
            : sorted[Math.floor(n / 2)];
        const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / (n - 1);
        const stdDev = Math.sqrt(variance);
        // 95% Confidence Interval
        const ci = AdvancedAnalytics_1.AdvancedAnalytics.confidenceInterval(data, 0.95);
        return {
            mean,
            median,
            min,
            max,
            stdDev,
            variance,
            confidenceInterval: {
                lower: ci.lowerBound,
                upper: ci.upperBound,
                level: 0.95
            }
        };
    }
    /**
     * Generiert Seeds für Replications
     */
    generateSeeds(count, baseSeed = 42) {
        const seeds = [];
        let seed = baseSeed;
        for (let i = 0; i < count; i++) {
            seeds.push(seed);
            // Linear Congruential Generator für nächsten Seed
            seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        }
        return seeds;
    }
    /**
     * Bestimmt optimale Anzahl Workers
     */
    getOptimalWorkerCount() {
        if (typeof globalThis.navigator !== 'undefined' && globalThis.navigator.hardwareConcurrency) {
            // Verwende 75% der verfügbaren Cores
            return Math.max(1, Math.floor(globalThis.navigator.hardwareConcurrency * 0.75));
        }
        // Fallback
        return 4;
    }
    /**
     * Common Random Numbers (CRN) - Variance Reduction Technique
     */
    async runWithCRN(models, baseConfig, replications) {
        if (models.length < 2) {
            throw new Error('CRN requires at least 2 models to compare');
        }
        console.log(`Running CRN comparison with ${models.length} scenarios...`);
        // Gleiche Seeds für alle Szenarien
        const seeds = this.generateSeeds(replications, baseConfig.seed);
        const scenarioResults = [];
        for (let i = 0; i < models.length; i++) {
            const model = models[i];
            console.log(`Running scenario ${i + 1}/${models.length}...`);
            const results = await this.runReplications(model, baseConfig, replications, {
                baseSeed: seeds[0] // Gleicher Basis-Seed
            });
            scenarioResults.push(results);
        }
        // Pairwise Comparisons
        const comparisons = this.compareScenarios(scenarioResults);
        return {
            scenarios: scenarioResults,
            comparisons
        };
    }
    /**
     * Vergleicht Szenarien paarweise
     */
    compareScenarios(scenarios) {
        const comparisons = [];
        for (let i = 0; i < scenarios.length; i++) {
            for (let j = i + 1; j < scenarios.length; j++) {
                const scenarioA = scenarios[i];
                const scenarioB = scenarios[j];
                // Differenzen berechnen
                const throughputDiffs = [];
                const leadTimeDiffs = [];
                for (let k = 0; k < scenarioA.replications.length; k++) {
                    throughputDiffs.push(scenarioB.replications[k].systemMetrics.throughput -
                        scenarioA.replications[k].systemMetrics.throughput);
                    leadTimeDiffs.push(scenarioB.replications[k].systemMetrics.averageLeadTime -
                        scenarioA.replications[k].systemMetrics.averageLeadTime);
                }
                comparisons.push({
                    scenarioAIndex: i,
                    scenarioBIndex: j,
                    throughputDifference: this.calculateStats(throughputDiffs),
                    leadTimeDifference: this.calculateStats(leadTimeDiffs)
                });
            }
        }
        return comparisons;
    }
}
exports.ParallelReplicationManager = ParallelReplicationManager;
//# sourceMappingURL=ParallelReplicationManager.js.map