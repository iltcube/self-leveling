// Тонкая обёртка над localStorage для мелких предпочтений.
// Намеренно без vueuse/Vue: слой api не должен знать про реактивность.

const PREFIX = 'self-leveling:'

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key)
  } catch {
    return null
  }
}

function writeRaw(key: string, value: string): void {
  try {
    localStorage.setItem(PREFIX + key, value)
  } catch {
    // приватный режим / переполнение — молча игнорируем, prefs некритичны
  }
}

export function getLastRoute(): string | null {
  return readRaw('lastRoute')
}

export function setLastRoute(path: string): void {
  writeRaw('lastRoute', path)
}

export function isOnboardingDone(): boolean {
  return readRaw('onboardingDone') === '1'
}

export function setOnboardingDone(done: boolean): void {
  writeRaw('onboardingDone', done ? '1' : '0')
}
