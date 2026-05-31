import { computed, type Ref } from 'vue'
import { STAT_DEFINITIONS, STAT_ORDER, type CharacterState, type StatType } from '../../../model'

// Доминирующая характеристика задаёт акцентный цвет 3D-сцены.
export function useAccentColor(character: Ref<CharacterState>) {
  const dominantStat = computed<StatType>(() => {
    let best: StatType = STAT_ORDER[0]
    for (const key of STAT_ORDER) {
      if (character.value.stats[key] > character.value.stats[best]) best = key
    }
    return best
  })

  // Резолвим CSS-переменную цвета в hex для three.
  const accentColor = computed(() => {
    const varName = STAT_DEFINITIONS[dominantStat.value].colorVar
    const resolved = getComputedStyle(document.documentElement).getPropertyValue(varName).trim()
    return resolved || '#8b6cff'
  })

  return { dominantStat, accentColor }
}
