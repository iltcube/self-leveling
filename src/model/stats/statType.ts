// Шесть характеристик персонажа. Ключи стабильны (код), ruLabel — только для UI.
export type StatType =
  | 'strength'
  | 'agility'
  | 'intellect'
  | 'vitality'
  | 'wisdom'
  | 'charisma'

export interface StatDefinition {
  key: StatType
  ruLabel: string
  // CSS-переменная цвета характеристики (из tokens.css)
  colorVar: string
  // Короткий символ/иконка для бейджей и гексагона
  icon: string
  // Какие привычки прокачивают эту характеристику — подсказка для пользователя.
  hint: string
}

// Порядок осей гексагона (по часовой стрелке от верхней вершины).
export const STAT_ORDER: StatType[] = [
  'strength',
  'agility',
  'intellect',
  'vitality',
  'wisdom',
  'charisma',
]

export const STAT_DEFINITIONS: Record<StatType, StatDefinition> = {
  strength: {
    key: 'strength',
    ruLabel: 'Сила',
    colorVar: '--stat-strength',
    icon: '⚔',
    hint: 'Силовые упражнения: отжимания, подтягивания, зал, гантели.',
  },
  agility: {
    key: 'agility',
    ruLabel: 'Ловкость',
    colorVar: '--stat-agility',
    icon: '➹',
    hint: 'Кардио и движение: бег, ходьба, велосипед, растяжка.',
  },
  intellect: {
    key: 'intellect',
    ruLabel: 'Интеллект',
    colorVar: '--stat-intellect',
    icon: '✦',
    hint: 'Обучение: книги, курсы, новые темы и навыки.',
  },
  vitality: {
    key: 'vitality',
    ruLabel: 'Витальность',
    colorVar: '--stat-vitality',
    icon: '❤',
    hint: 'Здоровье и режим: вода, сон, перерывы для глаз, зарядка.',
  },
  wisdom: {
    key: 'wisdom',
    ruLabel: 'Мудрость',
    colorVar: '--stat-wisdom',
    icon: '☾',
    hint: 'Регулярность и рефлексия: дневник, медитация, планирование.',
  },
  // charisma отображается как «Дух» (dark-fantasy), семантически — социальная категория
  charisma: {
    key: 'charisma',
    ruLabel: 'Дух',
    colorVar: '--stat-charisma',
    icon: '✧',
    hint: 'Общение и активность вне экрана: встречи, помощь людям, звонки близким.',
  },
}

export const STAT_LIST: StatDefinition[] = STAT_ORDER.map((key) => STAT_DEFINITIONS[key])

// Пустая запись XP по характеристикам — удобно как стартовое значение fold'а.
export function emptyStatRecord(): Record<StatType, number> {
  return {
    strength: 0,
    agility: 0,
    intellect: 0,
    vitality: 0,
    wisdom: 0,
    charisma: 0,
  }
}
