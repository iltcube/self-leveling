<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

// Архитектурная изоляция: вся работа с three живёт здесь. Снаружи компонент
// управляется простыми пропсами. Основной персонаж — загруженная GLTF-модель;
// процедурная фигура остаётся fallback'ом, если модель не загрузилась.
const props = defineProps<{
  accentColor: string // hex доминирующей характеристики, напр. '#8b6cff'
  level: number
}>()

const MODEL_URL = '/models/dark-knight.glb'
const TARGET_HEIGHT = 2.2 // к этой высоте (в юнитах сцены) нормируем модель любого масштаба

const container = ref<HTMLDivElement | null>(null)
// Если WebGL недоступен (старое устройство, отключённое ускорение) — показываем
// аккуратную заглушку вместо падения всей страницы персонажа.
const webglFailed = ref(false)
const loading = ref(true)

// Изменяемые ссылки на ресурсы three — нужны для корректного cleanup.
let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let controls: OrbitControls | null = null
let character: THREE.Object3D | null = null // текущий персонаж (модель или fallback)
let mixer: THREE.AnimationMixer | null = null // проигрыватель анимаций модели
let rimLight: THREE.PointLight | null = null
let baseScale = 1 // масштаб, подобранный под TARGET_HEIGHT (умножается на level-бонус)
let disposed = false
let rafId = 0
const clock = new THREE.Clock()

// --- Fallback: процедурная low-poly фигура (если GLTF не загрузился) ---
function buildFallbackCharacter(accent: THREE.Color): THREE.Group {
  const group = new THREE.Group()
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1a1b2a,
    roughness: 0.6,
    metalness: 0.2,
    emissive: accent.clone().multiplyScalar(0.12),
  })

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.9, 6, 12), bodyMat)
  torso.position.y = 1.05
  group.add(torso)

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), bodyMat)
  head.position.y = 1.95
  group.add(head)

  const limbGeo = new THREE.CapsuleGeometry(0.13, 0.7, 4, 8)
  for (const x of [-0.58, 0.58]) {
    const arm = new THREE.Mesh(limbGeo, bodyMat)
    arm.position.set(x, 1.1, 0)
    group.add(arm)
  }
  const legGeo = new THREE.CapsuleGeometry(0.16, 0.7, 4, 8)
  for (const x of [-0.22, 0.22]) {
    const leg = new THREE.Mesh(legGeo, bodyMat)
    leg.position.set(x, 0.35, 0)
    group.add(leg)
  }
  return group
}

// Тонкие частицы-«моты» для глубины (без перегруза).
function buildMotes(accent: THREE.Color): THREE.Points {
  const count = 60
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 4
    positions[i * 3 + 1] = Math.random() * 3
    positions[i * 3 + 2] = (Math.random() - 0.5) * 4
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const mat = new THREE.PointsMaterial({ color: accent, size: 0.03, transparent: true, opacity: 0.5 })
  return new THREE.Points(geo, mat)
}

// Центрируем по горизонтали, ставим «на пол» и нормируем к TARGET_HEIGHT.
function normalizeModel(model: THREE.Object3D): void {
  const box = new THREE.Box3().setFromObject(model)
  const size = new THREE.Vector3()
  const center = new THREE.Vector3()
  box.getSize(size)
  box.getCenter(center)

  baseScale = size.y > 0 ? TARGET_HEIGHT / size.y : 1
  model.scale.setScalar(baseScale)

  // После масштабирования заново берём bbox, чтобы поставить ноги на y=0 и центрировать.
  const box2 = new THREE.Box3().setFromObject(model)
  const size2 = new THREE.Vector3()
  const center2 = new THREE.Vector3()
  box2.getSize(size2)
  box2.getCenter(center2)
  model.position.x -= center2.x
  model.position.z -= center2.z
  model.position.y -= box2.min.y // нижняя точка в 0
}

function loadCharacterModel(): void {
  const loader = new GLTFLoader()
  loader.load(
    MODEL_URL,
    (gltf) => {
      if (disposed || !scene) return
      const model = gltf.scene
      normalizeModel(model)
      scene.add(model)
      character = model

      // Idle-анимация, если есть.
      if (gltf.animations.length > 0) {
        mixer = new THREE.AnimationMixer(model)
        mixer.clipAction(gltf.animations[0]).play()
      }

      applyLevelScale(props.level)
      loading.value = false
    },
    undefined,
    (err) => {
      // Не удалось загрузить модель — показываем процедурный fallback.
      console.warn('CharacterCanvas: модель не загрузилась, показан fallback.', err)
      if (!disposed && scene) {
        character = buildFallbackCharacter(new THREE.Color(props.accentColor || '#8b6cff'))
        scene.add(character)
        applyLevelScale(props.level)
      }
      loading.value = false
    },
  )
}

function initScene() {
  const el = container.value
  if (!el) return

  const accent = new THREE.Color(props.accentColor || '#8b6cff')

  scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0x0b0b12, 0.14)

  const width = el.clientWidth || 1
  const height = el.clientHeight || 1

  camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
  // Стартуем максимально близко (на минимальной дистанции орбиты).
  camera.position.set(0, 1.3, 2.2)

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)) // экономим GPU на iPhone
  renderer.setSize(width, height)
  // Корректный тон/цвета для PBR-материалов модели.
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1
  el.appendChild(renderer.domElement)

  // Освещение: ключевой свет + rim для силуэта + слабый ambient.
  const key = new THREE.DirectionalLight(0xffffff, 2.2)
  key.position.set(3, 5, 4)
  scene.add(key)

  const fill = new THREE.DirectionalLight(0xaab4ff, 0.6)
  fill.position.set(-4, 2, 2)
  scene.add(fill)

  rimLight = new THREE.PointLight(accent.getHex(), 12, 14)
  rimLight.position.set(-3, 2.5, -3)
  scene.add(rimLight)

  scene.add(new THREE.AmbientLight(0x404060, 0.7))

  // Пока модель грузится — в сцене только частицы; человек из фигур не показывается
  // (он появляется лишь как fallback, если загрузка модели не удалась).
  scene.add(buildMotes(accent))

  controls = new OrbitControls(camera, renderer.domElement)
  controls.enablePan = false
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.minDistance = 2.2 // максимальное приближение по умолчанию
  controls.maxDistance = 8
  controls.minPolarAngle = Math.PI * 0.18
  controls.maxPolarAngle = Math.PI * 0.62
  controls.target.set(0, 1.1, 0)
  controls.autoRotate = true
  controls.autoRotateSpeed = 0.8
  controls.addEventListener('start', () => {
    if (controls) controls.autoRotate = false
  })

  loadCharacterModel()
  applyLevelScale(props.level)
  animate()
}

// «Масштаб присутствия» слегка растёт с уровнем (атмосфера, не RPG-инвентарь).
function applyLevelScale(level: number) {
  if (!character) return
  const bonus = 1 + Math.min(level, 50) * 0.004
  // Для модели учитываем подобранный baseScale; fallback имеет baseScale = 1.
  character.scale.setScalar(baseScale * bonus)
}

function animate() {
  rafId = requestAnimationFrame(animate)
  const delta = clock.getDelta()
  mixer?.update(delta)
  controls?.update()
  if (renderer && scene && camera) renderer.render(scene, camera)
}

// Освобождение материала вместе с его текстурами (у модели их 14).
function disposeMaterial(m: THREE.Material): void {
  for (const value of Object.values(m as unknown as Record<string, unknown>)) {
    if (value instanceof THREE.Texture) value.dispose()
  }
  m.dispose()
}

// Корректный cleanup — иначе утечки на мобиле.
function disposeScene() {
  disposed = true
  cancelAnimationFrame(rafId)
  mixer?.stopAllAction()
  mixer = null
  controls?.dispose()
  if (scene) {
    scene.traverse((obj: THREE.Object3D) => {
      const mesh = obj as THREE.Mesh
      if (mesh.geometry) mesh.geometry.dispose()
      const material = mesh.material
      if (Array.isArray(material)) material.forEach(disposeMaterial)
      else if (material) disposeMaterial(material)
    })
  }
  if (renderer) {
    renderer.dispose()
    renderer.domElement.remove()
  }
  renderer = null
  scene = null
  camera = null
  controls = null
  character = null
  rimLight = null
}

onMounted(() => {
  try {
    initScene()
  } catch (e) {
    // WebGL мог не создаться — не роняем страницу, показываем заглушку.
    webglFailed.value = true
    loading.value = false
    disposeScene()
    console.warn('CharacterCanvas: WebGL недоступен, показана заглушка.', e)
  }
})
onBeforeUnmount(disposeScene)

// Ресайз по контейнеру канваса.
useResizeObserver(container, (entries) => {
  const entry = entries[0]
  if (!entry || !renderer || !camera) return
  const { width, height } = entry.contentRect
  if (width === 0 || height === 0) return
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
})

// Реакция на прогресс — без перестроения сцены: цвет акцентного света и масштаб.
watch(
  () => props.accentColor,
  (hex) => {
    if (rimLight) rimLight.color = new THREE.Color(hex || '#8b6cff')
  },
)
watch(() => props.level, applyLevelScale)
</script>

<template>
  <div ref="container" class="canvas-host">
    <div v-if="loading && !webglFailed" class="loading">
      <span class="spinner" />
      <span>Призыв…</span>
    </div>
    <div v-if="webglFailed" class="fallback">
      <div class="sigil">◈</div>
      <p>3D-сцена недоступна на этом устройстве</p>
    </div>
  </div>
</template>

<style scoped>
.canvas-host {
  position: relative;
  width: 100%;
  height: 340px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background:
    radial-gradient(60% 50% at 50% 35%, #1b1733 0%, transparent 70%),
    var(--bg-elevated);
  touch-action: none; /* OrbitControls сам обрабатывает жесты */
}
.loading,
.fallback {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  color: var(--text-faint);
  font-size: var(--fs-sm);
  pointer-events: none;
}
.spinner {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid var(--border-strong);
  border-top-color: var(--accent);
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.fallback .sigil {
  font-size: 56px;
  color: var(--accent);
  opacity: 0.6;
}
</style>
