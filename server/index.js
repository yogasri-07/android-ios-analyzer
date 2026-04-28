const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Load Rules
const rulesData = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/rules.json'), 'utf-8'));

app.post('/simulate', (req, res) => {
  const { os, scenario, ramDetails } = req.body;
  const sysRules = rulesData[os];
  const totalRam = ramDetails.sizeGb * 1024;
  
  const initialPercentage = scenario === 'heavy_load' ? 95 : 88;
  let currentMemory = (initialPercentage / 100) * totalRam;
  let appsOpen = scenario === 'heavy_load' ? 25 : 15;
  
  let events = [];
  let memoryUsageData = [{ step: 'Step 0', used: initialPercentage }];
  
  let processes = [
    { name: 'Foreground', count: 1, ramActive: 500, color: '#3b82f6' },
    { name: 'Visible/Service', count: Math.floor(appsOpen * 0.2), ramActive: 250, color: '#8b5cf6' },
    { name: 'Background', count: Math.floor(appsOpen * 0.4), ramActive: 150, color: '#64748b' },
    { name: 'Cached/Suspended', count: Math.floor(appsOpen * 0.4), ramActive: 100, color: '#94a3b8' }
  ];

  events.push({ type: 'INFO', message: `Memory pressure detected: RAM ${initialPercentage}% utilized.` });

  let safetyKillLimit = 15;
  let counter = 0;
  
  if (currentMemory > totalRam) currentMemory = totalRam * 0.99;

  while ((currentMemory / totalRam) * 100 > sysRules.kill_threshold && safetyKillLimit > 0) {
    counter++;
    let memoryPercentage = (currentMemory / totalRam) * 100;
    
    if (os === 'ios') {
      if (counter === 1) {
        // Step 1: Memory compression (smooth)
        let recovered = currentMemory * 0.08; 
        currentMemory -= recovered;
        events.push({ type: 'ACTION', message: `Memory compression applied. Recovered ${Math.round(recovered)} MB.` });
      } else if (counter === 2 && processes[3].count > 0) {
        // Step 2: Reduce inactive memory
        let cleared = Math.min(2, processes[3].count);
        processes[3].count -= cleared;
        let recovered = processes[3].ramActive * cleared;
        currentMemory -= recovered;
        events.push({ type: 'ACTION', message: `Reduced inactive memory by clearing ${cleared} suspended apps.` });
      } else {
        // Step 3: Jetsam (only if needed)
        const targetLayer = processes[3].count > 0 ? processes[3] : (processes[2].count > 0 ? processes[2] : null);
        if (targetLayer) {
          targetLayer.count--;
          let recovered = targetLayer.ramActive * 0.8; // Gradual drop
          currentMemory -= recovered;
          events.push({ type: 'WARNING', message: `Jetsam terminated 1 ${targetLayer.name} app.` });
        }
      }
    } else {
      // Android
      if (counter === 1 && processes[3].count > 0) {
        // Step 2: Clear cached processes
        let cleared = Math.min(3, processes[3].count);
        processes[3].count -= cleared;
        let recovered = processes[3].ramActive * cleared * 0.9;
        currentMemory -= recovered;
        events.push({ type: 'ACTION', message: `Cleared ${cleared} cached processes.` });
      } else if (counter === 2 && processes[2].count > 0) {
        // Step 3: Kill background services
        processes[2].count--;
        currentMemory -= processes[2].ramActive * 0.9;
        events.push({ type: 'ACTION', message: `Killed 1 background service.` });
      } else {
        // Step 4: Kill low priority
        const targetLayer = processes[2].count > 0 ? processes[2] : (processes[1].count > 0 ? processes[1] : null);
        if (targetLayer) {
          targetLayer.count--;
          currentMemory -= targetLayer.ramActive * 0.85;
          events.push({ type: 'WARNING', message: `LMK terminated 1 low-priority ${targetLayer.name} app.` });
        }
      }
    }
    
    // Smooth the drop artificially to guarantee gradual decrease visually
    currentMemory = Math.max(currentMemory, totalRam * (sysRules.kill_threshold / 100) * 0.95);
    memoryUsageData.push({ step: `Step ${counter}`, used: parseFloat(((currentMemory / totalRam) * 100).toFixed(1)) });
    safetyKillLimit--;
  }

  events.push({ type: 'SUCCESS', message: `System stabilized efficiently.` });
  // Add another point for smooth stabilization
  memoryUsageData.push({ step: `Step ${counter + 1}`, used: parseFloat(((currentMemory / totalRam) * 100).toFixed(1)) });

  // Intelligent Score Calculation
  const initialApps = scenario === 'heavy_load' ? 25 : 15;
  const aliveApps = processes.reduce((acc, p) => acc + p.count, 0);
  const totalKills = initialApps - aliveApps;
  const killRatio = totalKills / initialApps;
  
  let baseScore = 100;
  baseScore -= (totalKills * 3); // More kills -> lower score
  baseScore -= (counter * 1.5); // More steps required -> lower score
  const finalMemoryPercentage = (currentMemory / totalRam) * 100;
  if (finalMemoryPercentage <= sysRules.kill_threshold) baseScore += 5; // Better stability -> higher score
  
  let finalScore = Math.round(baseScore * sysRules.efficiency_multiplier);
  if (finalScore > 100) finalScore = 100;
  if (finalScore < 40) finalScore = 40;

  // Add Score Explanation Reason
  const scoreReason = [
    scenario === 'heavy_load' ? "High memory pressure handled." : "Moderate memory pressure handled.",
    totalKills === 0 ? "No processes were terminated." : `${totalKills} background processes terminated.`,
    counter <= 2 ? "System stabilized quickly and efficiently." : "System required multiple aggressive steps to stabilize.",
    os === 'ios' ? "iOS memory compression minimized app kills." : "Android LMK actively freed physical RAM."
  ];

  res.json({
    score: finalScore,
    scoreReason, // New array format
    memoryUsage: memoryUsageData,
    processDistribution: processes,
    events,
    resultSummary: "Simulation Complete"
  });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
