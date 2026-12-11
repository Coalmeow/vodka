/**
 * Translated labels for the UI metadata in `controls.ts` and `palette.ts` and
 * for the settings definitions, runtime packages and PC Setup checks the
 * backend sends.
 *
 * The English source stays where it is (the backend reads it); these helpers
 * only pick the text the UI shows. Keys are built from the metadata, so a new
 * field, setting or runtime keeps showing its English text until a translation
 * is added for it.
 */
import {
  launchFields,
  pathFields,
  runtimeHighlights,
  settingsTabs,
  type KeybindActionMeta,
  type KeybindGroupMeta,
  type LaunchFieldMeta,
  type PathFieldMeta,
  type SegmentedOption,
} from './controls'
import { t, td } from './i18n'
import { PALETTE_PRESETS, type ThemeTokenMeta } from './palette'
import type { Definition, Package, SettingsTab, SetupCheck } from './types'

/** Label of a top-level navigation tab (`Tab` ids: Play, Setup, Settings, Runtimes, Console). */
export function navLabel(id: string): string {
  return td(`nav.${id.toLowerCase()}`, id)
}

export function pathLabel(field: PathFieldMeta): string {
  return td(`path.${field.key}.label`, field.label)
}

export function pathHelp(field: PathFieldMeta): string {
  return td(`path.${field.key}.help`, field.help)
}

export function pathLabelFor(key: string): string {
  const field = pathFields.find(item => item.key === key)
  return field ? pathLabel(field) : key
}

export function launchLabel(field: LaunchFieldMeta): string {
  return td(`option.${field.key}.label`, field.label)
}

export function launchDescription(field: LaunchFieldMeta): string {
  return td(`option.${field.key}.desc`, field.description)
}

export function launchChoiceLabel(field: LaunchFieldMeta, value: string): string {
  const choice = field.choices?.find(([choiceValue]) => choiceValue === value)
  if (!choice) return value
  return td(`option.${field.key}.choice.${value}`, choice[1])
}

export function launchPlaceholder(field: LaunchFieldMeta): string {
  if (field.placeholder === 'Auto') return t('choice.auto')
  if (field.placeholder === 'Default') return t('choice.default')
  return field.placeholder ?? ''
}

export function settingsTabLabel(id: SettingsTab): string {
  const tab = settingsTabs.find(item => item.id === id)
  return tab ? td(`settings.tab.${id}`, tab.label) : id
}

export function actionLabel(action: KeybindActionMeta): string {
  return td(`keybind.${action.key}.label`, action.label)
}

export function actionDescription(action: KeybindActionMeta): string {
  return td(`keybind.${action.key}.desc`, action.description)
}

export function groupTitle(group: KeybindGroupMeta): string {
  return td(`keybindGroup.${group.title}`, group.title)
}

export function promptStyleLabel(option: SegmentedOption): string {
  return td(`keybinds.prompt.${option.value}`, option.label)
}

export function autoCenterLabel(option: SegmentedOption): string {
  return td(`keybinds.autoCenter.${option.value}`, option.label)
}

export function sprintModeLabel(option: SegmentedOption): string {
  return td(`keybinds.sprint.${option.value}`, option.label)
}

/** Accessible name of a segmented control's group (title setting or launch option). */
export function segmentedGroupLabel(kind: 'setting' | 'option', key: string): string {
  return td(`${kind}.${key}.label`, key)
}

/** Label of one segment of a segmented control (title setting or launch option). */
export function segmentedOptionLabel(key: string, option: SegmentedOption): string {
  const label = td(`seg.${key}.${option.value}`, '')
  if (label) return label
  const field = launchFields.find(item => item.key === key)
  if (field?.choices?.some(([value]) => value === option.value)) return launchChoiceLabel(field, option.value)
  return option.label
}

export function advancedGroupLabel(title: string): string {
  return td(`advGroup.${title}`, title)
}

export function runtimeHighlight(id: string): string {
  return td(`runtimeHighlight.${id}`, runtimeHighlights[id] ?? '')
}

export function settingLabel(def: Definition): string {
  return td(`setting.${def.key}.label`, def.label)
}

/** Friendly description of a title setting, or the raw engine text when there is none. */
export function settingDescription(def: Definition): string {
  const friendly = td(`setting.${def.key}.desc`, '')
  if (friendly) return friendly
  return td(`setting.${def.key}.about`, def.description)
}

export function runtimeTitle(pkg: Package): string {
  return td(`runtime.${pkg.id}.title`, pkg.title)
}

/** Name of a runtime package from its id alone (shown while it installs). */
export function runtimeName(id: string): string {
  return td(`runtime.${id}.title`, id)
}

export function runtimeDetail(pkg: Package): string {
  return td(`runtime.${pkg.id}.detail`, pkg.detail)
}

export function checkTitle(check: SetupCheck): string {
  return td(`setup.${check.id}.title`, check.title)
}

export function checkFixLabel(check: SetupCheck): string {
  return check.fix ? td(`setup.${check.id}.fix`, check.fix) : ''
}

export function presetName(id: string): string {
  return td(`preset.${id}.name`, PALETTE_PRESETS.find(preset => preset.id === id)?.name ?? id)
}

export function presetTagline(id: string): string {
  return td(`preset.${id}.tagline`, PALETTE_PRESETS.find(preset => preset.id === id)?.tagline ?? '')
}

export function tokenLabel(token: ThemeTokenMeta): string {
  return td(`token.${token.key}`, token.label)
}
