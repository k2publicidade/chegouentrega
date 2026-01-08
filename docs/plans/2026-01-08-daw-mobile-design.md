# BeatForge Mobile - Design Document

**Data**: 2026-01-08
**Versão**: 1.0
**Status**: Design aprovado, aguardando implementação

---

## Visão Geral do Produto

**BeatForge Mobile** é uma DAW (Digital Audio Workstation) profissional focada em beatmaking e produção de loops, otimizada para dispositivos móveis (smartphones e tablets). O público-alvo são produtores profissionais que querem produzir música de qualidade studio diretamente no mobile, sem compromissos de performance ou funcionalidade.

### Objetivos do Produto

- **Performance profissional**: Latência de 5-10ms, qualidade de áudio studio
- **Experiência mobile-first**: Interface otimizada para touch, gestures intuitivos
- **Produtividade máxima**: Workflow rápido, sem barreiras criativas
- **Ecossistema expansível**: Marketplace de samples/presets, colaboração cloud

### Escopo do MVP (4-5 meses)

- Step sequencer profissional (16-32 passos adaptativos)
- Sampler mid-level (time-stretch, pitch-shift, edição básica)
- 5-6 efeitos essenciais de qualidade
- Export completo (WAV/MP3/STEMS) + Ableton Link
- Cloud sync e backup de projetos
- Biblioteca curada de 100-150 samples profissionais
- Base técnica preparada para marketplace (lançamento futuro)

---

## 1. Arquitetura Geral

### Arquitetura de 3 Camadas

```
┌─────────────────────────────────────────────────────────┐
│         PRESENTATION LAYER (React Native + TS)          │
│  - UI Components (StepGrid, Sampler, Mixer, Effects)   │
│  - Navigation, Animations (Reanimated 2)               │
│  - State Management (Zustand + React Context)          │
│  - Persistence (MMKV)                                   │
└────────────────────┬────────────────────────────────────┘
                     │
          ┌──────────▼──────────┐
          │   BRIDGE LAYER      │
          │  JSI (Zero-copy)    │
          │  - AudioEngine      │
          │  - Sampler          │
          │  - Effects          │
          │  - Transport        │
          └──────────┬──────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│          AUDIO CORE LAYER (C++ Shared)                  │
│  Android: Oboe (AAudio/OpenSL ES)                       │
│  iOS: Core Audio (Audio Units, Audio Queue)            │
│  - DSP (time-stretch, pitch-shift, effects)            │
│  - Real-time audio thread (priority 99)                │
│  - Buffer: 128-256 samples (5-10ms latency)            │
└─────────────────────────────────────────────────────────┘
```

### Stack Tecnológico

**Frontend:**
- React Native 0.73+ com TypeScript
- React Navigation (stack + bottom tabs)
- Reanimated 2 (animações 60fps)
- Zustand (state global) + React Context (state local)
- MMKV (persistência ultra-rápida)
- React Native Skia (canvas para step grid)

**Audio Engine:**
- C++ 17 compartilhado entre plataformas
- Oboe 1.8+ para Android (AAudio API)
- Core Audio para iOS (Audio Units, Audio Queue)
- JSI (JavaScript Interface) para bridge zero-copy
- Latência alvo: 5-10ms (128-256 samples @ 44.1kHz)

**Backend (Serverless Híbrido):**
- Supabase: Auth, PostgreSQL, Storage, Real-time
- Vercel Edge Functions: APIs customizadas
- CloudFlare R2 + CDN: Distribuição de samples

---

## 2. Componentes Core do Audio Engine

### 2.1 Step Sequencer Engine (C++)

**Características:**
- Grid adaptativo: 16 passos (smartphone) → 32 passos (tablet)
- 8 tracks simultâneas
- Resolução: 1/16 notes (expandível para 1/32, 1/64)
- BPM: 60-200 com precisão de 0.1
- Swing control: 50-75%

**Pattern System:**
- Até 8 patterns por projeto
- Pattern chaining (sequence de patterns)
- Copy/paste/duplicate patterns
- Randomize com seed control

**Step Properties:**
```cpp
struct Step {
    bool active;              // Step on/off
    uint8_t velocity;         // 0-127 (MIDI standard)
    uint8_t probability;      // 0-100%
    int8_t microTiming;       // -50ms to +50ms
};
```

**Performance:**
- Scheduling: Look-ahead de 100ms
- Jitter: <1ms (média), <5ms (máximo)
- CPU: <5% por track em idle, <15% durante playback

### 2.2 Sampler Engine (C++)

**Playback:**
- Interpolação linear para pitch-shift (-24 a +24 semitons)
- Preservação de formants (opcional, CPU intensive)
- Loop points com crossfade (0-50ms)
- Envelope ADSR por sample

**Time-stretching:**
- Algoritmo: Phase Vocoder (STFT-based)
- Range: 0.5x a 2.0x (50% a 200% speed)
- Quality modes:
  - Fast: FFT size 1024 (baixa latência)
  - Quality: FFT size 4096 (melhor qualidade)
- Preserva pitch durante time-stretch

**Sample Editor:**
- Trim start/end points (sample-accurate)
- Normalize volume (peak ou RMS)
- Fade in/out automático (5-50ms)
- Reverse playback
- DC offset removal

**Formato e Conversão:**
- Suporta: WAV, MP3, FLAC, OGG
- Converte internamente para: 44.1kHz, 16-bit PCM
- Streaming: Samples >10MB (carrega em chunks)
- RAM cache: Samples <10MB (carrega completo)

### 2.3 Transport System

**Clock Master:**
- Precisão: ±1ms (99.9% do tempo)
- Sync sources:
  - Internal clock (software timer)
  - Ableton Link (network sync)
  - MIDI clock in (Bluetooth/USB)

**Ableton Link:**
- Protocol: v3.0
- Quantum: 4 beats (configurável)
- Latency compensation automática
- Peers discovery via mDNS

**Transport Controls:**
- Play/Pause/Stop
- Record (overdub mode)
- Loop on/off
- Metronome (visual + audio)
- Pre-roll: 0, 1, 2, 4 bars

---

## 3. Sistema de Efeitos e Mixer

### 3.1 Efeitos DSP (C++)

**1. Reverb (Freeverb Algorithm):**
```
Parâmetros:
- Room Size: 0-100% (controla tempo de decaimento)
- Damping: 0-100% (controla high-frequency roll-off)
- Wet/Dry: 0-100%
```

**2. Delay (Ping-Pong Stereo):**
```
Parâmetros:
- Time: 1/32 a 4 bars (sync ao BPM) ou 1ms-2000ms (free)
- Feedback: 0-95%
- Wet/Dry: 0-100%
- Stereo Width: 0-100%
```

**3. Filter (State-Variable Filter):**
```
Tipos: Low-Pass, High-Pass, Band-Pass, Notch
Parâmetros:
- Cutoff: 20Hz - 20kHz
- Resonance: 0-100% (self-oscillation at 100%)
- Type: LP/HP/BP/Notch
- Slope: 12dB/oct ou 24dB/oct
```

**4. Distortion (Waveshaping + Soft Clipping):**
```
Parâmetros:
- Drive: 0-100% (gain pré-distorção)
- Tone: 0-100% (tilt EQ)
- Mix: 0-100% (parallel processing)
- Type: Soft, Hard, Tube, Fuzz
```

**5. Compressor (Feed-Forward):**
```
Parâmetros:
- Threshold: -60dB a 0dB
- Ratio: 1:1 a 20:1
- Attack: 0.1ms - 100ms
- Release: 10ms - 1000ms
- Makeup Gain: 0-24dB (auto ou manual)
```

**6. Bitcrusher:**
```
Parâmetros:
- Sample Rate: 44.1kHz down to 1kHz
- Bit Depth: 16-bit down to 1-bit
- Mix: 0-100%
```

### 3.2 Mixer (8 Canais + Master)

**Por Canal:**
- Volume Fader: -∞ a +6dB (resolução 0.1dB)
- Pan: L100 ↔ C ↔ R100
- Mute/Solo (com exclusive solo)
- 2 Send levels: Send A (Reverb), Send B (Delay)
- Metering: Peak hold (1s) + RMS

**Master Bus:**
- Volume Fader: -∞ a +6dB
- Limiter automático:
  - Threshold: -0.3dB (previne clipping)
  - Look-ahead: 5ms
  - Release: 50ms
- Metering: Peak + RMS + LUFS (integrated)

**Routing:**
```
Track → Insert Effects → Fader/Pan → Sends → Master Bus → Limiter → Output
                                         ↓
                                    Send A/B → Return Effects → Master
```

---

## 4. Interface e UX Adaptativa

### 4.1 Layout Responsivo

**Smartphone (< 7" diagonal):**

**Portrait Mode:**
- Bottom tabs navigation:
  - Sequencer | Sampler | Mixer | Library | Settings
- Full-screen por view
- Transport controls fixos no topo

**Landscape Mode:**
- Sequencer expandido (mais steps visíveis)
- Transport controls na lateral esquerda
- Quick access: Efeitos e mixer como overlays

**Tablet (≥ 7" diagonal):**

**Landscape (Modo primário):**
- Split-view:
  - Sequencer (60%) | Mixer (40%)
  - Sampler (70%) | Effects Rack (30%)
- Floating panels (drag & drop):
  - Piano roll overlay
  - Effect chain inspector
  - Sample browser sidebar
- Multi-touch: Suporta até 10 toques simultâneos

### 4.2 Gestures e Interações

**Sequencer Grid:**
- **Tap**: Toggle step on/off
- **Long-press**: Editar velocity/probability (popup)
- **Swipe horizontal**: Navegar patterns (prev/next)
- **Swipe vertical**: Scroll tracks (mais de 8)
- **Pinch-to-zoom**: Zoom horizontal (16↔32↔64 steps)
- **Two-finger tap**: Select multiple steps

**Sampler Waveform:**
- **Drag selection**: Trim start/end
- **Pinch-to-zoom**: Zoom temporal
- **Tap marcador**: Set loop point
- **Double-tap**: Reset zoom

**Mixer Faders:**
- **Vertical drag**: Ajustar volume
- **Horizontal drag (pan)**: Ajustar pan
- **Double-tap**: Reset to 0dB/center
- **Haptic feedback**: A cada 3dB ou center

### 4.3 Componentes Críticos

**`<StepGrid>` (React Native Skia):**
- Renderiza 512+ steps sem lag
- Canvas nativo (60fps garantido)
- Color-coding: Velocity heatmap
- Grid snapping visual

**`<Waveform>` (SVG otimizado):**
- Downsampling inteligente (1 ponto por pixel)
- Zoom levels: 1x, 2x, 4x, 8x
- Lazy loading para samples grandes

**`<Fader>` (Reanimated 2):**
- Animação na UI thread (não bloqueia JS)
- Haptic feedback (iOS: UIImpactFeedback, Android: HapticFeedback)
- Gesture handler otimizado

**`<TransportControls>`:**
- Play/Stop/Record sempre visíveis
- BPM tap-tempo (4 taps = média)
- Visual metronome (LED-style blink)

---

## 5. Backend e Cloud (Serverless)

### 5.1 Supabase (Core Backend)

**Authentication:**
- Email/Password (com email verification)
- OAuth: Google, Apple Sign-In
- JWT tokens (refresh automático)

**Database Schema (PostgreSQL):**

```sql
-- Usuários e perfis
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  subscription_tier TEXT DEFAULT 'free', -- free, pro, premium
  storage_used_mb INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projetos
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  bpm NUMERIC(5,1) DEFAULT 120.0,
  file_path TEXT, -- Storage path
  file_size_mb NUMERIC(6,2),
  thumbnail_url TEXT,
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Samples (user uploads + marketplace)
CREATE TABLE samples (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id), -- NULL for marketplace items
  name TEXT NOT NULL,
  category TEXT, -- drums, bass, melody, fx, etc
  file_path TEXT,
  file_size_mb NUMERIC(6,2),
  duration_ms INTEGER,
  bpm NUMERIC(5,1),
  key TEXT, -- C, Dm, etc
  is_marketplace BOOLEAN DEFAULT false,
  price_cents INTEGER, -- NULL = free
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Compras (marketplace)
CREATE TABLE purchases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  sample_id UUID REFERENCES samples(id),
  price_paid_cents INTEGER,
  purchased_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_projects_user ON projects(user_id, updated_at DESC);
CREATE INDEX idx_samples_marketplace ON samples(is_marketplace, category);
CREATE INDEX idx_purchases_user ON purchases(user_id, purchased_at DESC);
```

**Storage (S3-compatible):**
```
/projects/{userId}/{projectId}/
  ├── project.beatforge        # JSON metadata + refs
  ├── audio/                    # Stems e bounce
  │   ├── master.wav
  │   ├── stem_drums.wav
  │   └── stem_bass.wav
  └── samples/                  # Samples custom do projeto
      └── {sampleId}.wav

/samples/{userId}/
  └── {sampleId}.wav            # User uploads

/marketplace/
  ├── drums/
  ├── bass/
  ├── melody/
  └── fx/
```

**Real-time (WebSocket):**
- Sync de projetos compartilhados (futuro)
- Notificações de updates (marketplace, samples)
- Presença colaborativa (quem está editando)

### 5.2 Vercel Edge Functions

**API Endpoints:**

```typescript
// Export render server-side (stems separation)
POST /api/export
Body: { projectId, format: 'wav' | 'mp3', stems: boolean }
Response: { exportId, status, downloadUrl }

// Busca vetorial de samples (semantic search)
GET /api/marketplace/search?q=808+bass&category=drums
Response: { samples: Sample[], total: number }

// Ableton Link relay (sync remoto entre devices)
WebSocket /api/ableton-link
Protocol: Ableton Link over WebSocket
```

### 5.3 CloudFlare R2 + CDN

**Distribuição de Samples:**
- Marketplace samples via CDN global
- Cache agressivo (samples são imutáveis)
- Bandwidth ilimitado (vantagem vs S3)
- Geo-routing automático (baixa latência global)

**URL Structure:**
```
https://cdn.beatforge.app/marketplace/drums/808-boom.wav
https://cdn.beatforge.app/marketplace/bass/sub-bass-c.wav
```

### 5.4 Sincronização Offline-First

**Estratégia:**
1. **Trabalho local**: Todas operações são local-first
2. **Queue de sync**: Mudanças ficam em fila local (MMKV)
3. **Sync automático**: Quando online, envia delta para Supabase
4. **Conflict resolution**: Last-write-wins (timestamp comparison)

**Delta Sync:**
- Apenas mudanças são enviadas (não projeto inteiro)
- Diff binário para arquivos de áudio (rsync-style)
- Compressão gzip antes do upload

---

## 6. Modelo de Dados

### 6.1 Formato de Projeto (.beatforge)

**Estrutura JSON:**

```typescript
interface Project {
  version: string; // "1.0.0" (semantic versioning)

  metadata: {
    id: string; // UUID
    name: string;
    bpm: number; // 60-200
    timeSignature: [number, number]; // [4, 4]
    createdAt: string; // ISO 8601
    modifiedAt: string;
    author?: string;
  };

  tracks: Track[]; // max 8 tracks

  patterns: Pattern[]; // max 8 patterns

  patternSequence: string[]; // Array de pattern IDs (ordem de playback)

  samples: SampleReference[]; // Refs para arquivos

  mixer: {
    channels: MixerChannel[8];
    masterVolume: number; // -∞ to +6dB
    masterEffects: Effect[];
    sendReturns: {
      sendA: ReturnChannel; // Reverb
      sendB: ReturnChannel; // Delay
    };
  };

  abletonLink: {
    enabled: boolean;
    quantum: number; // 4 beats default
  };
}

interface Track {
  id: string;
  name: string;
  color: string; // Hex color
  sampleId: string; // Ref para sample
  steps: Step[32]; // Até 32 steps
  effects: Effect[]; // Insert effects
  mixerChannelId: string;
  muted: boolean;
  solo: boolean;
}

interface Step {
  active: boolean;
  velocity: number; // 0-127
  probability: number; // 0-100
  microTiming: number; // -50 to +50ms
}

interface Pattern {
  id: string;
  name: string;
  length: number; // 16 or 32 steps
  trackStates: { [trackId: string]: Step[] };
}

interface SampleReference {
  id: string;
  name: string;
  filePath: string; // Local ou cloud URL
  duration: number; // ms
  sampleRate: number;
  channels: number; // 1 = mono, 2 = stereo
  bpm?: number; // Detected BPM
  key?: string; // Detected key (C, Dm, etc)
}

interface Effect {
  type: 'reverb' | 'delay' | 'filter' | 'distortion' | 'compressor' | 'bitcrusher';
  enabled: boolean;
  parameters: { [key: string]: number };
  preset?: string;
}

interface MixerChannel {
  id: string;
  volume: number; // -∞ to +6dB
  pan: number; // -100 to +100 (L to R)
  muted: boolean;
  solo: boolean;
  sendA: number; // 0-100% (send to reverb)
  sendB: number; // 0-100% (send to delay)
}
```

### 6.2 Persistência Local

**MMKV (Key-Value Store):**
```typescript
// Metadata rápido (não precisa deserializar JSON)
mmkv.set('current_project_id', projectId);
mmkv.set('last_bpm', 128.5);
mmkv.set('user_settings', JSON.stringify(settings));

// User preferences
mmkv.set('dark_mode', true);
mmkv.set('haptic_feedback', true);
mmkv.set('metronome_volume', 0.8);
```

**FileSystem (react-native-fs):**
```
/Documents/BeatForge/
  ├── projects/
  │   ├── {projectId}/
  │   │   ├── project.beatforge      # JSON metadata
  │   │   ├── audio/                 # Stems
  │   │   └── samples/               # Custom samples
  ├── library/                       # User sample library
  │   ├── drums/
  │   ├── bass/
  │   └── melody/
  └── cache/                         # Marketplace downloads
      └── {sampleId}.wav
```

### 6.3 Versionamento e Auto-Save

**Auto-save:**
- A cada 30 segundos (em background thread)
- Ao mudar de tela (componentWillUnmount)
- Ao receber app state change (background)

**Snapshots:**
- Mantém últimos 10 saves
- Timestamp + diff do anterior
- Garbage collection após 30 dias

**Crash Recovery:**
- Salva estado em `last_emergency_save.beatforge`
- Ao reabrir após crash, pergunta se quer restaurar
- Limpa arquivo após restauração bem-sucedida

---

## 7. Error Handling e Resiliência

### 7.1 Audio Engine Errors

**Buffer Underrun (crackling/popping):**
```
Detection: Monitor callback timing
Action:
  1. Log warning (Sentry)
  2. Aumenta buffer size: 128 → 256 → 512 samples
  3. Notifica usuário: "Aumentamos buffer de áudio para evitar glitches"
  4. Sugere fechar apps em background
```

**Sample Not Found:**
```
Detection: File.exists() falha ao carregar sample
Action:
  1. Mostra placeholder waveform (sine wave 440Hz)
  2. Marca track como "missing sample" (ícone amarelo)
  3. Permite playback com placeholder
  4. Oferece "re-link" sample (browse filesystem)
```

**Audio Device Lost (headphone disconnect):**
```
Detection: Audio stream callback não chama
Action:
  1. Pausa playback automaticamente
  2. Re-inicializa audio stream com novo device
  3. Notifica usuário: "Dispositivo de áudio mudou"
  4. Resume playback se estava tocando
```

**CPU Overload:**
```
Detection: Callback duration > buffer duration
Action:
  1. Desabilita efeitos temporariamente (ordem: bitcrusher, reverb, delay)
  2. Reduz voices simultâneas (8 → 4)
  3. Notifica usuário: "CPU alto, efeitos desabilitados"
  4. Re-habilita quando CPU normaliza (<50%)
```

### 7.2 Network Errors

**Sync Failed:**
```
Strategy: Exponential backoff retry
  - Retry 1: 1s delay
  - Retry 2: 2s delay
  - Retry 3: 4s delay
  - Retry 4: 8s delay
  - Desiste: Mostra "Sync offline, mudanças locais salvas"
```

**Download Interrupted:**
```
Action:
  1. Salva byte offset em MMKV
  2. Próxima tentativa usa Range header: "bytes={offset}-"
  3. Resume download do ponto de parada
  4. Valida hash SHA256 ao final
```

**Conflict (mesmo projeto editado em 2 devices):**
```
Detection: Server version_timestamp > local version_timestamp
Action:
  1. Salva versão local como "{name}_conflict_{timestamp}.beatforge"
  2. Mostra diff visual (tracks modificados, samples adicionados)
  3. Usuário escolhe: "Manter local" ou "Usar servidor" ou "Merge manual"
```

### 7.3 App Crashes e Recovery

**Sentry Integration:**
```typescript
Sentry.init({
  dsn: SENTRY_DSN,
  environment: __DEV__ ? 'development' : 'production',
  beforeSend(event) {
    // Remove dados sensíveis (user emails, sample paths)
    delete event.user?.email;
    return event;
  }
});
```

**Crash Recovery Flow:**
```
1. App inicia
2. Verifica se há "last_emergency_save.beatforge"
3. Se sim:
   - Mostra dialog: "Detectamos um encerramento inesperado. Restaurar projeto?"
   - [Restaurar] → Carrega emergency save
   - [Descartar] → Deleta arquivo
4. Continua inicialização normal
```

### 7.4 Performance e Battery

**Memory Pressure (iOS/Android):**
```
Detection: onMemoryWarning callback
Action:
  1. Unload samples não utilizados (LRU cache)
  2. Limpa cache de waveforms renderizadas
  3. Força garbage collection (Java/Kotlin)
  4. Notifica se memória continua crítica
```

**Battery Saver Mode:**
```
Detection: getBatteryLevel() < 20%
Action:
  1. Pergunta usuário: "Ativar modo economia de bateria?"
  2. Se sim:
     - Reduz sample rate: 44.1kHz → 22.05kHz
     - Desabilita visual waveforms (mostra apenas grid)
     - Reduz frame rate: 60fps → 30fps
     - Desabilita haptic feedback
```

---

## 8. Testing Strategy

### 8.1 Unit Tests

**Audio DSP Tests (C++ Google Test):**
```cpp
// Exemplo: Teste de reverb
TEST(ReverbTest, OutputNotSilent) {
  Reverb reverb(44100);
  reverb.setRoomSize(0.5);

  float input[1024];
  float output[1024];

  // Input: Impulse (1.0 no primeiro sample)
  std::fill(input, input + 1024, 0.0f);
  input[0] = 1.0f;

  reverb.process(input, output, 1024);

  // Output deve ter cauda de reverb (não silêncio)
  float rms = calculateRMS(output, 1024);
  EXPECT_GT(rms, 0.01); // Pelo menos 1% do sinal
}

// Teste de pitch-shift accuracy
TEST(SamplerTest, PitchShiftAccuracy) {
  Sampler sampler;
  sampler.loadSample("test_440hz.wav"); // Sine 440Hz
  sampler.setPitchShift(12); // +1 octave = 880Hz

  float output[44100]; // 1 segundo
  sampler.renderToBuffer(output, 44100);

  float detectedFreq = detectFrequency(output, 44100);
  EXPECT_NEAR(detectedFreq, 880.0, 5.0); // ±5Hz tolerância
}
```

**Sequencer Tests (Jest + TypeScript):**
```typescript
describe('StepSequencer', () => {
  it('should trigger steps at correct timing', () => {
    const sequencer = new StepSequencer(120); // 120 BPM
    const track = sequencer.addTrack('drums');

    track.setStep(0, { active: true, velocity: 127 });
    track.setStep(4, { active: true, velocity: 100 });

    const events = sequencer.getEventsForRange(0, 8); // 8 steps

    expect(events).toHaveLength(2);
    expect(events[0]).toMatchObject({
      step: 0,
      timestamp: 0,
      velocity: 127
    });
    expect(events[1]).toMatchObject({
      step: 4,
      timestamp: 500, // 500ms later at 120 BPM
      velocity: 100
    });
  });
});
```

### 8.2 Integration Tests

**Audio Pipeline Test:**
```typescript
it('should record → process → export without data loss', async () => {
  const project = new Project();
  const track = project.addTrack('test');

  // 1. Record
  await track.recordSample('test_input.wav');
  expect(track.sample).toBeDefined();

  // 2. Process (add effect)
  track.addEffect('reverb', { roomSize: 0.8 });

  // 3. Export
  const exportPath = await project.export({
    format: 'wav',
    sampleRate: 44100,
    bitDepth: 16
  });

  // Verify
  const exportedFile = await AudioFile.load(exportPath);
  expect(exportedFile.duration).toBeCloseTo(
    track.sample.duration,
    100 // ±100ms
  );
  expect(exportedFile.peakLevel).toBeLessThan(0); // No clipping
});
```

**Cloud Sync Test:**
```typescript
it('should sync project to cloud and restore correctly', async () => {
  const project = await Project.load('test_project');
  const originalBPM = project.bpm;

  // 1. Modify
  project.bpm = 140;
  await project.save();

  // 2. Upload
  await CloudSync.upload(project.id);

  // 3. Delete local
  await Project.delete(project.id);

  // 4. Download
  const restored = await CloudSync.download(project.id);

  expect(restored.bpm).toBe(140);
  expect(restored.tracks).toHaveLength(project.tracks.length);
});
```

### 8.3 E2E Tests (Detox)

**Critical Path: Create → Record → Export**
```typescript
describe('BeatForge E2E', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  it('should create project, record pattern, and export', async () => {
    // 1. Create project
    await element(by.id('new-project-btn')).tap();
    await element(by.id('project-name-input')).typeText('Test Song');
    await element(by.id('create-btn')).tap();

    // 2. Add sample
    await element(by.id('library-tab')).tap();
    await element(by.id('sample-808-kick')).tap();

    // 3. Add steps to sequencer
    await element(by.id('sequencer-tab')).tap();
    await element(by.id('step-0-track-0')).tap();
    await element(by.id('step-4-track-0')).tap();
    await element(by.id('step-8-track-0')).tap();

    // 4. Play
    await element(by.id('transport-play')).tap();
    await waitFor(element(by.id('transport-playing')))
      .toBeVisible()
      .withTimeout(1000);

    // 5. Stop
    await element(by.id('transport-stop')).tap();

    // 6. Export
    await element(by.id('menu-btn')).tap();
    await element(by.id('export-btn')).tap();
    await element(by.id('export-wav')).tap();

    // 7. Verify
    await waitFor(element(by.text('Export concluído!')))
      .toBeVisible()
      .withTimeout(5000);
  });
});
```

### 8.4 Performance Tests

**Latency Measurement:**
```typescript
it('should have tap-to-sound latency < 10ms', async () => {
  const latencies: number[] = [];

  for (let i = 0; i < 100; i++) {
    const tapTime = performance.now();

    // Trigger sample playback
    audioEngine.playSample('test_click.wav');

    // Wait for audio callback
    const soundTime = await waitForAudioOutput();

    latencies.push(soundTime - tapTime);
  }

  const avgLatency = average(latencies);
  const p95Latency = percentile(latencies, 95);

  expect(avgLatency).toBeLessThan(10);
  expect(p95Latency).toBeLessThan(15);
});
```

**CPU Usage Test:**
```typescript
it('should use < 40% CPU with 8 tracks + effects', async () => {
  const project = await Project.create();

  // Add 8 tracks
  for (let i = 0; i < 8; i++) {
    const track = project.addTrack(`track-${i}`);
    track.loadSample('808_kick.wav');
    track.addEffect('reverb');
  }

  // Start playback
  audioEngine.play();

  // Measure CPU after 5 seconds (steady state)
  await delay(5000);
  const cpuUsage = await getCPUUsage();

  expect(cpuUsage).toBeLessThan(40);
});
```

### 8.5 Beta Testing

**TestFlight (iOS) + Google Play Beta (Android):**

**Participantes:**
- 50-100 produtores profissionais
- Mix de beatmakers, produtores de hip-hop, electronic music
- Devices diversos: iPhone 12-15, iPad Pro, Samsung Galaxy, Pixel

**Métricas Coletadas:**
- Crash rate (alvo: <0.1%)
- Session length (alvo: média 15min+)
- Feature usage (quais efeitos, quantos tracks, etc)
- Audio glitches reportados
- Latency perceived (survey)

**Feedback Loops:**
- In-app feedback button (screenshot + logs)
- Weekly surveys (NPS, feature requests)
- Discord community para discussão
- Bi-weekly updates com changelog

---

## 9. Modelo de Negócio

### 9.1 Pricing

**App Base: $39.99 (compra única)**
- Acesso completo ao app
- 8 tracks, step sequencer, sampler, efeitos
- Biblioteca inicial de 100-150 samples profissionais
- Export ilimitado (WAV/MP3/STEMS)
- Ableton Link

**Cloud Sync (opcional): $4.99/mês ou $49.99/ano**
- Backup automático de projetos
- Sync entre devices
- 10GB de storage (expandível)
- Versionamento de projetos

**Marketplace (revenue share futuro):**
- Sample packs: $4.99 - $29.99
- Presets/templates: $2.99 - $9.99
- Effect plugins (futuros): $9.99 - $49.99
- BeatForge fica com 30%, criador com 70%

### 9.2 Projeção de Receita (Ano 1)

**Premissas conservadoras:**
- 10,000 downloads no primeiro ano
- Conversion rate: 5% (500 vendas)
- Cloud subscription: 20% dos compradores (100 subs)

**Receita Estimada:**
```
App sales: 500 × $39.99 = $19,995
Cloud subs: 100 × $49.99/ano = $4,999
Total Ano 1: ~$25,000
```

**Custos Estimados:**
```
Supabase: $25/mês × 12 = $300
Vercel: $20/mês × 12 = $240
CloudFlare R2: $10/mês × 12 = $120
Apple Developer: $99/ano
Google Play: $25 one-time
Total: ~$800

Lucro bruto: $24,200
```

---

## 10. Roadmap Pós-MVP

### Versão 1.1 (2-3 meses após launch)
- Marketplace básico (browse, comprar sample packs)
- MIDI keyboard support (Bluetooth)
- AudioUnit plugins (iOS)
- Automation lanes (volume, pan, filter cutoff)

### Versão 1.2 (4-6 meses)
- Colaboração em tempo real (2+ usuários editando)
- Piano roll editor (além do step sequencer)
- Vocal recording + auto-tune
- Export direto para SoundCloud/YouTube

### Versão 2.0 (8-12 meses)
- Multipista completa (16 tracks)
- Video sync (produzir trilha para vídeo)
- AI-assisted production (sugestões de acordes, drums)
- Plugin SDK (devs podem criar efeitos custom)

---

## 11. Riscos e Mitigações

### Risco 1: Latência maior que esperado
**Mitigação:**
- Benchmark early em devices reais (não só emulador)
- Fallback: Aumentar buffer size se <10ms impossível
- Transparência: Mostrar latência atual nas settings

### Risco 2: Bateria drena muito rápido
**Mitigação:**
- Battery profiling desde início (Xcode Instruments, Android Profiler)
- Modo Low Power automático <20%
- Tutorial de otimização (fechar apps, modo avião)

### Risco 3: App rejected pela App Store (áudio em background)
**Mitigação:**
- Seguir guidelines de Audio Session (AVAudioSession)
- Justificar uso de background audio (DAW legítima)
- Ter build alternativa sem background se necessário

### Risco 4: Poucos downloads (marketing fraco)
**Mitigação:**
- Beta com influencers (YouTube producers)
- Demos de músicas feitas 100% no app
- Subreddit, Instagram, TikTok presence
- Promo: Early bird pricing ($29.99 primeiros 1000)

---

## 12. Definição de Sucesso (6 meses)

**Métricas Chave:**
- ✅ **500+ vendas** do app ($20k revenue)
- ✅ **4.5+ rating** na App Store e Google Play
- ✅ **<0.5% crash rate** (estabilidade)
- ✅ **50+ reviews** mencionando "profissional" ou "studio quality"
- ✅ **20+ músicas** publicadas no SoundCloud/YouTube com #BeatForgeMobile

**Próximos Passos:**
- Se métricas atingidas → Investir em marketing + acelerar roadmap
- Se não atingidas → Pivotar features baseado em feedback

---

## Conclusão

Este design document define uma DAW mobile profissional focada em beatmaking, com arquitetura nativa de alto desempenho (React Native + C++), experiência adaptativa (smartphone → tablet), e ecossistema expansível (marketplace, cloud sync).

O MVP diferenciado (4-5 meses) entrega valor real para profissionais sem comprometer timeline, preparando base sólida para crescimento futuro.

**Status**: Design validado, pronto para plano de implementação.
