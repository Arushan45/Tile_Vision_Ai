<template>
  <v-app>
    <v-main>
      <v-container fluid class="bg-grey-darken-4 text-white pa-6 rounded-xl min-vh-100">
    <v-row>
      <v-col cols="12">
        <h2 class="text-h4 font-weight-bold mb-2 text-primary">Tile Vision AI: Defect Detection</h2>
        <p class="text-subtitle-1 text-grey-lighten-1">Real-time computer vision (YOLOv8) scanning for glaze anomalies before firing.</p>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="4">
        <v-card class="bg-grey-darken-3 pa-5 rounded-lg h-100 d-flex flex-column" elevation="4">
          <h3 class="text-h6 mb-4 text-grey-lighten-1">Edge Device Controls</h3>
          
          <v-btn 
            color="primary" 
            size="x-large" 
            block 
            class="mb-6 font-weight-bold"
            @click="scanNextTile"
            :loading="isScanning"
            prepend-icon="mdi-camera-iris"
          >
            Scan Next Tile
          </v-btn>

          <div class="mb-4">
            <div class="d-flex justify-space-between mb-2">
              <span class="text-body-2">AI Confidence Threshold</span>
              <span class="text-body-2 font-weight-bold text-info">{{ confidenceThreshold }}%</span>
            </div>
            <input
              class="confidence-slider w-100"
              type="range"
              :value="confidenceThreshold"
              min="50"
              max="99"
              step="1"
              @input="confidenceThreshold = Number($event.target.value)"
            />
            <p class="text-caption text-grey mt-1">Predictions below this % are ignored.</p>
          </div>

          <v-divider class="my-4 border-opacity-50"></v-divider>

          <h3 class="text-h6 mb-4 text-grey-lighten-1">Shift Statistics</h3>
          
          <v-row dense>
            <v-col cols="6">
              <v-card class="bg-grey-darken-4 pa-3 text-center border">
                <div class="text-caption text-grey">Total Scanned</div>
                <div class="text-h5 font-weight-bold">{{ totalScanned }}</div>
              </v-card>
            </v-col>
            <v-col cols="6">
              <v-card class="bg-grey-darken-4 pa-3 text-center border border-error">
                <div class="text-caption text-error">Total Rejected</div>
                <div class="text-h5 font-weight-bold text-error">{{ totalRejected }}</div>
              </v-card>
            </v-col>
          </v-row>

          <div class="mt-auto pt-6">
            <span class="text-body-2 text-grey-lighten-1 mb-1 d-block">System Action:</span>
            <v-alert
              :color="systemActionColor"
              theme="dark"
              variant="flat"
              class="font-weight-bold text-center"
            >
              {{ systemActionText }}
            </v-alert>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" md="8">
        <v-card class="bg-grey-darken-3 pa-5 rounded-lg h-100 d-flex flex-column" elevation="4">
          <div class="d-flex justify-space-between align-center mb-4">
            <h3 class="text-h6 text-grey-lighten-1">Overhead Conveyor Feed (Cam 1)</h3>
            <v-chip size="small" variant="flat" color="red" prepend-icon="mdi-record" class="animate-pulse">
              LIVE INFERENCE
            </v-chip>
          </div>
          
          <div class="flex-grow-1 bg-black rounded border border-grey-darken-2 position-relative d-flex align-center justify-center overflow-hidden" style="min-height: 450px;">
            
            <div class="position-absolute w-100 h-100" style="background: repeating-linear-gradient(0deg, #111, #111 20px, #1a1a1a 20px, #1a1a1a 40px);"></div>

            <div 
              v-if="tileVisible"
              class="tile-surface position-relative bg-grey-lighten-2 rounded-sm"
              style="width: 300px; height: 300px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);"
            >
              <div v-if="currentDefect === 'pinhole'" class="defect-dot" style="top: 30%; left: 60%;"></div>
              <div v-if="currentDefect === 'chipped'" class="defect-chip" style="bottom: -2px; left: -2px;"></div>

              <div 
                v-if="scanComplete && currentDefect !== 'perfect'" 
                class="bounding-box position-absolute border-md border-error"
                :style="boundingBoxStyle"
              >
                <div class="box-label bg-error text-white text-caption font-weight-bold px-1">
                  {{ defectLabel }} ({{ Math.floor(Math.random() * (99 - 92 + 1) + 92) }}%)
                </div>
              </div>
            </div>

            <div v-if="isScanning" class="scanner-laser position-absolute w-100"></div>

          </div>
        </v-card>
      </v-col>
    </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref, computed } from 'vue'

// UI States
const isScanning = ref(false)
const scanComplete = ref(false)
const tileVisible = ref(true)
const confidenceThreshold = ref(85)

// Stats
const totalScanned = ref(0)
const totalRejected = ref(0)

// Tile State (perfect, pinhole, chipped)
const currentDefect = ref('perfect')

// Trigger the scanning process
const scanNextTile = () => {
  if (isScanning.value) return
  
  // Reset view for new tile
  scanComplete.value = false
  tileVisible.value = false
  
  // Slight delay to simulate tile moving onto camera view
  setTimeout(() => {
    tileVisible.value = true
    isScanning.value = true
    
    // Randomize the next tile's condition
    // 60% chance perfect, 20% pinhole, 20% chipped edge
    const rand = Math.random()
    if (rand < 0.6) currentDefect.value = 'perfect'
    else if (rand < 0.8) currentDefect.value = 'pinhole'
    else currentDefect.value = 'chipped'

    // Simulate AI inference time (800ms)
    setTimeout(() => {
      isScanning.value = false
      scanComplete.value = true
      totalScanned.value++
      
      if (currentDefect.value !== 'perfect') {
        totalRejected.value++
      }
    }, 800)

  }, 300)
}

// Map the defect to bounding box coordinates and labels
const boundingBoxStyle = computed(() => {
  if (currentDefect.value === 'pinhole') {
    return { top: '25%', left: '55%', width: '40px', height: '40px' }
  } else if (currentDefect.value === 'chipped') {
    return { bottom: '0', left: '0', width: '60px', height: '60px' }
  }
  return {}
})

const defectLabel = computed(() => {
  if (currentDefect.value === 'pinhole') return 'Glaze Pinhole'
  if (currentDefect.value === 'chipped') return 'Chipped Edge'
  return ''
})

// Dynamic Alerts based on the result
const systemActionText = computed(() => {
  if (!scanComplete.value && !isScanning.value) return 'WAITING FOR TILE...'
  if (isScanning.value) return 'ANALYZING SURFACE...'
  if (currentDefect.value === 'perfect') return 'PASS: TILE PROCEEDING TO KILN'
  return 'REJECT: PNEUMATIC ARM ACTIVATED'
})

const systemActionColor = computed(() => {
  if (!scanComplete.value && !isScanning.value) return 'grey-darken-2'
  if (isScanning.value) return 'info'
  if (currentDefect.value === 'perfect') return 'success'
  return 'error'
})
</script>

<style scoped>
/* Red AI Bounding Box */
.bounding-box {
  border-width: 3px !important;
  border-style: solid;
  z-index: 10;
  background-color: rgba(244, 67, 54, 0.1);
}
.box-label {
  position: absolute;
  top: -22px;
  left: -3px;
  white-space: nowrap;
}

/* Simulated Physical Defects on the Tile */
.defect-dot {
  position: absolute;
  width: 6px;
  height: 6px;
  background-color: #424242;
  border-radius: 50%;
  box-shadow: inset 1px 1px 3px rgba(0,0,0,0.8);
}
.defect-chip {
  position: absolute;
  width: 0;
  height: 0;
  border-bottom: 40px solid #111; /* Matches conveyor belt background to look like missing piece */
  border-right: 40px solid transparent;
}

/* Scanning Laser Animation */
.scanner-laser {
  height: 4px;
  background: #00E676;
  box-shadow: 0 0 15px #00E676, 0 0 30px #00E676;
  top: 0;
  left: 0;
  animation: scan 0.8s linear infinite;
  z-index: 20;
}

@keyframes scan {
  0% { top: 10%; opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 1; }
  100% { top: 90%; opacity: 0; }
}

/* Blinking record light */
.animate-pulse {
  animation: pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.confidence-slider {
  accent-color: #29b6f6;
  cursor: pointer;
}
</style>
