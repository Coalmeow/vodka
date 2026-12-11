/**
 * Localizes the messages the Rust backend sends (console output, notices,
 * error text).
 *
 * The backend keeps producing English. Every message is matched against a
 * table of known English texts and replaced by its dictionary entry; anything
 * that is not in the table is shown exactly as it arrived, so a new or changed
 * backend message degrades to English instead of disappearing.
 *
 * A rule's English text uses `{0}`, `{1}`, … for numbers and `{name}`,
 * `{path}`, … for anything else; `{…}` marks a part that is passed through
 * untranslated (for example a product name inside a sentence).
 */
import { locale, td, type Params } from './i18n'

interface Rule {
  pattern: RegExp
  key: string
  params: (match: RegExpExecArray) => Params
}

const NUMBER = '([\\d.,]+)'
const TEXT = '(.*?)'

function rule(key: string, english: string, whole = true): Rule {
  const names: (string | null)[] = []
  const source = english
    .split(/(\{…\}|\{\w+\})/)
    .map(part => {
      if (part === '{…}') {
        names.push(null)
        return TEXT
      }
      const placeholder = /^\{(\w+)\}$/.exec(part)
      if (placeholder) {
        names.push(placeholder[1])
        return /^\d+$/.test(placeholder[1]) ? NUMBER : TEXT
      }
      return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    })
    .join('')
  return {
    pattern: new RegExp(whole ? `^${source}$` : source),
    key,
    params: match => {
      const params: Params = {}
      names.forEach((name, index) => {
        if (name !== null && match[index + 1] !== undefined) params[name] = match[index + 1]
      })
      return params
    },
  }
}

/** Rules that translate a whole message. */
const WHOLE_RULES: Rule[] = [
  // config.rs
  rule('backend.config.absolutePath', 'Choose an absolute path'),
  rule('backend.config.driveMissing', 'This drive does not exist'),
  rule('backend.config.isFile', '{path} is a file'),
  rule('backend.config.outsideSourceTree', 'Choose a folder outside the LARP source tree'),
  rule('backend.config.selectGameFolder', 'Select the folder containing game_scarlett_master.exe'),
  rule('backend.config.selectVodkaExe', 'Select the VODKA executable (vodka.exe)'),
  rule(
    'backend.config.launcherItself',
    'That is the launcher itself (vodka-launcher.exe). Select vodka.exe instead.',
  ),
  rule('backend.config.selectShaderFolder', 'Select a shader replacement folder'),
  rule('backend.config.selectExistingFile', 'Select an existing .{ext} file'),
  rule('backend.config.unknownPathField', 'Unknown path field'),
  rule('backend.config.chooseConsole', 'Choose a console'),
  rule('backend.config.chooseResolution', 'Choose a supported resolution'),
  rule('backend.config.chooseDlssPreset', 'Choose a supported DLSS preset'),
  rule('backend.config.chooseDlssInt8', 'Choose a supported DLSS INT8 mode'),
  rule('backend.config.chooseRayTracing', 'Choose a ray tracing mode'),
  rule('backend.config.mipBiasFinite', 'Mip bias must be a finite number'),
  rule('backend.config.subrenderWorkers', 'Subrender workers must be between 5 and 8'),
  rule('backend.config.positiveMb', '{label} must be a positive number of MB'),
  rule('backend.config.cacheCapTooLarge', 'DirectStorage cache cap is too large'),
  rule('backend.config.unknownTheme', 'Unknown theme'),
  rule('backend.config.invalidThemeColor', 'Invalid theme color {key}'),

  // bindings.rs
  rule('backend.bindings.empty', 'Key binding cannot be empty'),
  rule('backend.bindings.invalidHex', 'Invalid hex virtual key code: {key}'),
  rule('backend.bindings.outOfRange', 'Virtual key code must be between 0x01 and 0xFE: {key}'),
  rule('backend.bindings.unsupported', 'Unsupported key binding: {key}'),
  rule('backend.bindings.stickSensitivity', 'Stick sensitivity must be between 0.005 and 5.0'),
  rule('backend.bindings.aimSensitivity', '1:1 Aim sensitivity must be between 0.00005 and 0.05'),
  rule('backend.bindings.sprintMode', 'Sprint mode must be click, hold, tap, or holda'),
  rule('backend.bindings.prompts', 'Prompts must be auto, keys, xbox, or playstation'),
  rule('backend.bindings.autoCenter', 'Vehicle auto-center must be auto, off, or on'),
  rule('backend.bindings.unknownAction', "Unknown keybind action '{action}'"),

  // main.rs
  rule('backend.main.runtimeInstallInProgress', 'Runtime installation is in progress'),
  rule('backend.main.installAlreadyInProgress', 'An installation is already in progress'),
  rule(
    'backend.main.stopOperationFirst',
    'Stop the current LARP operation before installing runtimes',
  ),
  rule(
    'backend.main.anotherInstallInProgress',
    'Another installation or update is already in progress',
  ),
  rule('backend.main.stopVodkaFirst', 'Stop VODKA before installing an update'),
  rule('backend.main.windowsFolderMissing', 'The Windows folder could not be located'),
  rule('backend.main.openingLink', 'Opening the link in your browser'),
  rule('backend.main.creatingLogsFolder', 'Creating the logs folder'),
  rule('backend.main.openingLogsFolder', 'Opening the logs folder'),

  // runtimes.rs
  rule('backend.runtimes.downloadingArchive', 'Downloading official archive'),
  rule('backend.runtimes.verifyingArchive', 'Verifying archive files'),
  rule('backend.runtimes.installingFiles', 'Installing verified files'),
  rule('backend.runtimes.verifyingFile', 'Verifying {file}'),
  rule('backend.runtimes.downloadingFile', 'Downloading {file}'),
  rule('backend.runtimes.openingArchive', 'Opening the runtime archive'),
  rule('backend.runtimes.findingFile', 'Finding {file} in the runtime archive'),
  rule('backend.runtimes.installingFile', 'Installing {file}'),
  rule('backend.runtimes.unknownPackage', 'Unknown runtime package'),
  rule('backend.runtimes.chooseFile', 'Choose at least one runtime file'),
  rule('backend.runtimes.missingFileName', 'Missing file name'),
  rule('backend.runtimes.downloadLimit', 'File exceeds the download limit'),
  rule(
    'backend.runtimes.hashMismatch',
    'SHA-256 mismatch for {file}. Expected {expected}, received {actual}',
  ),
  rule(
    'backend.runtimes.importMismatch',
    'SHA-256 mismatch: {file} does not match a file for {package}',
  ),
  rule('backend.runtimes.notVerifiedFile', '{file} is not a verified file or archive for {package}'),

  // pcsetup.rs: check details
  rule(
    'backend.setup.pagefile.lowDisk',
    'System managed, but only {0} GB free on {drive} — Windows needs ~20 GB free to grow the pagefile or the game can crash with os error 1455.',
  ),
  rule(
    'backend.setup.pagefile.systemManaged',
    'System managed: Windows grows it when the game needs more memory.',
  ),
  rule('backend.setup.pagefile.custom', 'Custom, up to {0} GB.'),
  rule(
    'backend.setup.pagefile.customSmall',
    'Custom and small (up to {0} GB; commit limit ~{1} GB). The game and shader compiler can crash with os error 1455 / 0xC0000409 when commit runs out.',
  ),
  rule(
    'backend.setup.pagefile.off',
    'Turned off. The game needs one: crashes with os error 1455 are likely.',
  ),
  rule('backend.setup.couldNotRead', 'Could not be read.'),
  rule('backend.setup.couldNotCheck', 'Could not be checked.'),
  rule('backend.setup.gpu.vram', '{gpu} · {0} GB VRAM'),
  rule(
    'backend.setup.gpu.amd',
    '{gpu} · {0} GB VRAM. VODKA is tuned and tested on NVIDIA only; AMD cards often crash in the shader compiler. LarpCity has a separate AMD build.',
  ),
  rule(
    'backend.setup.gpu.nvidiaOnly',
    '{gpu} · {0} GB VRAM. VODKA is tuned and tested on NVIDIA only.',
  ),
  rule('backend.setup.driver.version', 'Version {0}.{1}.'),
  rule(
    'backend.setup.driver.old',
    'Version {0}.{1}. Older than {2}.{3}: update for DLSS 4 / Frame Generation and fewer driver resets.',
  ),
  rule('backend.setup.preset.matches', 'Matches the recommendation for {0} GB: {wanted}.'),
  rule('backend.setup.preset.recommended', 'Recommended for {0} GB: {wanted}.'),
  rule(
    'backend.setup.nvprofile.raised',
    "The driver's shader heap is raised for vodka.exe (fewer 0x887A0005 device resets).",
  ),
  rule(
    'backend.setup.nvprofile.default',
    "The driver's shader heap is at its default 512 MB: 8 GB cards can hit 0x887A0005 device resets.",
  ),
  rule('backend.setup.gpupref.high', 'Set to High performance.'),
  rule(
    'backend.setup.gpupref.multiGpu',
    'This PC has more than one GPU. Windows may run the game on the integrated one (very slow, or 0xC0000409 crashes).',
  ),
  rule('backend.setup.hags.on', 'On (needed for DLSS Frame Generation).'),
  rule('backend.setup.hags.off', 'Off: DLSS Frame Generation cannot run without it.'),
  rule(
    'backend.setup.gamefiles.chooseFolder',
    'Choose the game folder in Settings → Game & Paths first.',
  ),
  rule('backend.setup.gamefiles.ok', 'The files the game checks at start are there.'),
  rule('backend.setup.gamefiles.missing', 'Missing: {files}. Re-copy your game dump.'),
  rule(
    'backend.setup.shaders.missingFolder',
    'Missing shader-replace folder next to vodka.exe. Extract the full vodka-win64.zip archive (including shader-replace) into one folder.',
  ),
  rule(
    'backend.setup.shaders.foreignPack',
    'Found {0} foreign file(s) in shader-replace (Victory / ReVictory shader pack detected via .shader-pack-version). Foreign shader packs use a different layout and cause missing pipelines / a black 3D world.',
  ),
  rule(
    'backend.setup.shaders.unrecognized',
    'Found {0} unrecognized file(s) in shader-replace ({1} foreign .dxil). Mixing shader packs from other forks (Victory, LarpCity, etc.) causes missing pipelines and a black 3D world.',
  ),
  rule(
    'backend.setup.shaders.extra',
    "Found {0} unrecognized extra file(s) in shader-replace. Clean them so only VODKA's shipped shaders remain.",
  ),
  rule(
    'backend.setup.shaders.noVodkaShaders',
    'The shader-replace folder has no VODKA shader files. Re-extract shader-replace from vodka-win64.zip.',
  ),
  rule(
    'backend.setup.shaders.clean',
    'Clean ({0} VODKA shader files, no foreign shader packs).',
  ),
  rule(
    'backend.setup.remappers.none',
    "None running. If buttons still feel swapped, turn off Steam Input for VODKA (when added to Steam) and the controller's own remap app (e.g. SCUF).",
  ),
  rule(
    'backend.setup.remappers.running',
    '{list} running: it can swap triggers and bumpers or send each button twice. Close it while playing (VODKA reads Xbox, PlayStation and most pads directly).',
  ),
  rule(
    'backend.setup.overlays.running',
    '{list} running: its overlay can crash Frame Generation or cost frames. Close it if you have problems.',
  ),

  // pcsetup.rs: results of applying a fix
  rule(
    'backend.setup.fix.notMade',
    'The change was not made (administrator approval canceled or failed).',
  ),
  rule(
    'backend.setup.fix.pagefileDone',
    'Pagefile set to System Managed. Restart Windows to apply it.',
  ),
  rule(
    'backend.setup.fix.hagsDone',
    'Hardware-accelerated GPU scheduling turned on. Restart Windows to apply it.',
  ),
  rule('backend.setup.fix.nvprofileDone', 'NVIDIA shader cache profile applied.'),
  rule(
    'backend.setup.fix.nvprofileNotApplied',
    'The NVIDIA profile was not applied (administrator approval canceled or failed).',
  ),
  rule('backend.setup.fix.gpuPrefRefused', 'Windows refused the GPU preference.'),
  rule('backend.setup.fix.gpuPrefDone', 'vodka.exe now runs on the High performance GPU.'),
  rule('backend.setup.fix.noShaderFolder', 'Could not find the shader-replace folder to clean.'),
  rule('backend.setup.fix.removingFile', 'Removing foreign shader file {path}'),
  rule('backend.setup.fix.shadersAlreadyClean', 'shader-replace is already clean.'),
  rule(
    'backend.setup.fix.shadersCleaned',
    'Removed {0} foreign file(s) from shader-replace. Run Prepare Shaders once if needed.',
  ),
  rule('backend.setup.fix.nothingToApply', 'Nothing to apply for {id}'),

  // pcsetup.rs: save import
  rule('backend.saves.larpCity', 'LarpCity (AppData)'),
  rule('backend.saves.chosenFolder', 'Chosen folder'),
  rule('backend.saves.none', 'No saves in {path}'),
  rule('backend.saves.backingUp', 'Backing up {path}'),
  rule('backend.saves.copying', 'Copying the saves'),
  rule('backend.saves.imported', 'Imported {0} save files.{note}'),

  // process.rs
  rule(
    'backend.process.foreignShaders',
    'Warning: found {0} foreign file(s) in shader-replace{marker} — foreign shader packs can cause missing pipelines or a black 3D world. Open PC Setup -> Remove foreign shaders to clean it.',
  ),
  rule(
    'backend.process.nvprofilePrompt',
    'Applying NVIDIA driver shader profile (UAC prompt)…',
  ),
  rule(
    'backend.process.nvprofileNeedsAdmin',
    'NVIDIA driver shader heap profile needs one-time administrator approval.',
  ),
  rule('backend.process.nvprofileApplied', 'NVIDIA driver shader heap profile applied.'),
  rule(
    'backend.process.nvprofileSkipped',
    'Skipped NVIDIA driver shader heap profile (elevation canceled or failed); continuing launch.',
  ),
  rule(
    'backend.process.launcherAsCore',
    'VODKA Executable is set to vodka-launcher.exe (the launcher itself). Select vodka.exe in Settings -> Game & Paths.',
  ),
  rule(
    'backend.process.shaderFolderMissing',
    'The configured shader-replace folder does not exist: {path}. Extract the full vodka-win64.zip archive or fix Shader Replacements in Settings -> Advanced.',
  ),
  rule(
    'backend.process.shaderFolderNotFound',
    "Missing 'shader-replace' folder next to vodka.exe ({path}). Extract the full vodka-win64.zip archive (including the shader-replace folder) into one folder, not just the .exe files.",
  ),
  rule('backend.process.noParentDir', 'The LARP executable needs a parent directory'),
  rule('backend.process.creatingCacheDir', 'Creating the shader cache directory'),
  rule('backend.process.readingOutput', 'Reading process output: {error}'),
  rule('backend.process.alreadyRunning', 'An operation is already running'),
  rule('backend.process.starting', 'Starting {kind}'),
  rule('backend.process.gameStopped', 'Game stopped'),
  rule('backend.process.canceled', 'Operation canceled'),
  rule(
    'backend.process.compatFinished',
    'Shader translation finished in compatibility mode',
  ),
  rule('backend.process.finished', '{kind} finished'),
  rule('backend.process.profileNoChanges', 'NVIDIA shader profile needs no changes'),
  rule('backend.process.profileNeedsAdmin', 'NVIDIA shader profile requires administrator rights'),
  rule('backend.process.applyingProfile', 'Applying NVIDIA shader profile (UAC prompt)…'),
  rule('backend.process.applyingProfileShort', 'Applying NVIDIA shader profile'),
  rule('backend.process.translatingCompat', 'Translating shaders in compatibility mode'),
  rule(
    'backend.process.compatNote',
    'This LARP build uses translate --pipelines. Compatibility mode reports shader and pipeline results, and may leave the gameplay cache unchanged.',
  ),
  rule('backend.process.gameRunning', 'Game running'),
  rule('backend.process.preparingShaders', 'Preparing shaders'),
  rule('backend.process.stoppingCore', 'Stopping vodka.exe'),
  rule('backend.process.startingCore', 'Starting vodka.exe'),
  rule('backend.process.endedUnexpectedly', '{kind} ended unexpectedly'),
  rule('backend.process.endedWithCode', '{kind} ended with exit code {0} ({1})'),

  // process.rs: crash diagnostics
  rule(
    'backend.diag.commitExhausted',
    'Windows ran out of virtual memory / pagefile (os error 1455): Your Windows commit limit was exhausted. Set Windows pagefile to System Managed in PC Setup (with 20+ GB free on your Windows drive), close heavy background apps, and restart Windows.',
  ),
  rule(
    'backend.diag.shaderPrepCrash',
    'Shader preparation crashed (0xC0000005). Click Prepare Shaders again: finished shaders are kept, so it continues where it stopped. If it keeps crashing, update your GPU driver, set your Windows pagefile to System Managed, and close other heavy apps.',
  ),
  rule(
    'backend.diag.watchdogHang',
    '30-Second Hang Watchdog (0xC0000005): A game frame or shader/pipeline compile stalled for over 30s. Click Play again — compiled shaders are already saved. If it happens mid-game, close heavy background apps and check crashes.log.',
  ),
  rule(
    'backend.diag.amdCompiler',
    'Crash (0xC0000005 in AMD shader compiler): Update your AMD Radeon driver, delete the cache folder, and try Series S.',
  ),
  rule(
    'backend.diag.nvidiaDriver',
    'Crash (0xC0000005 in NVIDIA / Frame Gen driver): Try turning off Built-in MFG-Unlocker or Frame Generation, and update your NVIDIA driver.',
  ),
  rule(
    'backend.diag.gameCode',
    'Crash (0xC0000005 inside game code): Check that your Windows pagefile is System Managed (at least 2x RAM) and verify your game .rpf files are not corrupted.',
  ),
  rule(
    'backend.diag.accessViolation',
    'Crash (0xC0000005 access violation): Try disabling Built-in MFG-Unlocker in Settings -> Upscaling, ensure Windows pagefile is System Managed, and check crashes.log in Open Logs Folder.',
  ),
  rule(
    'backend.diag.driverReset',
    'GPU Driver Reset / Device Removed (0x887A0005): On NVIDIA, run Apply NVIDIA Profile in Settings -> Advanced (sets 2 GB shader heap). On 8 GB GPUs, use Series S and close browsers/overlays.',
  ),
  rule(
    'backend.diag.outOfVram',
    'Out of VRAM / Pagefile or Integrated GPU selected (0xC0000409): Set vodka.exe to High Performance GPU in Windows Graphics Settings, use Series S, and ensure Windows Virtual Memory (pagefile) is System Managed.',
  ),
  rule(
    'backend.diag.missingTtdb',
    'Game Assertion (0x80000003): Missing data\\ttdb\\graphics\\ttdb_graphics.ttpf in your game folder. Re-verify your game dump.',
  ),
  rule(
    'backend.diag.missingAppdata',
    'Game Assertion (0x80000003): Missing or corrupted appdata0.rpf. Ensure game_scarlett_master.exe is in the same folder as your .rpf files.',
  ),
  rule(
    'backend.diag.seriesSNoNative',
    'Game Assertion (0x80000003): Series S does not support Native/DLAA upscaler mode. Set Upscaler Mode to Quality or Performance.',
  ),
  rule(
    'backend.diag.corruptRpf',
    'Game Assertion (0x80000003): Corrupted or truncated .rpf archive in your game folder. Re-copy your game files.',
  ),
  rule(
    'backend.diag.watchdogCompile',
    '30-Second Hang Watchdog (0x80000003): First-time shader/pipeline compile took over 30s. Simply click Play again — compiled shaders are already saved!',
  ),
  rule(
    'backend.diag.assertion',
    'Game Assertion / Breakpoint (0x80000003): Check data\\7952987A\\crashes.log for the +0x offset, or verify your game files.',
  ),
  rule(
    'backend.diag.unsupportedGpu',
    'Unsupported GPU (exit 78): Your GPU does not support DirectX 12 Hardware Ray Tracing (DXR), which GTA VI requires (RTX 20-series / RX 6000-series or newer).',
  ),
  rule(
    'backend.diag.cppUnhandled',
    '{kind} stopped on an error the game or a graphics component did not handle (0xE06D7363)',
  ),
  rule('backend.diag.gameSaid', ': the game said "{said}"'),
  rule(
    'backend.diag.hintDriverReset',
    'The GPU driver reset: run Apply NVIDIA Profile in Settings -> Advanced, use Series S on 8 GB cards, and close browsers and overlays.',
  ),
  rule(
    'backend.diag.hintD3d12',
    'D3D12 / Agility SDK initialization failed: open Runtimes -> verify Direct3D 12 Agility SDK, set vodka.exe to High Performance NVIDIA GPU in Windows Graphics Settings, and close overlays (RivaTuner/MSI Afterburner).',
  ),
  rule(
    'backend.diag.hintOutOfMemory',
    'Windows ran out of memory: set your pagefile to System Managed and close other heavy apps.',
  ),
  rule(
    'backend.diag.hintFrameGen',
    'It came from DLSS / Frame Generation: turn off Built-in MFG-Unlocker or Frame Generation and update your NVIDIA driver.',
  ),
  rule(
    'backend.diag.hintGeneric',
    'Update your GPU driver, try with Frame Generation and Built-in MFG-Unlocker off, and click Play again. If it keeps happening, report it on GitHub with your logs (Console -> Open Logs Folder).',
  ),

  // updater.rs
  rule('backend.update.fetchingChecksums', 'Fetching checksums for v{0}…'),
  rule('backend.update.downloading', 'Downloading VODKA v{0}…'),
  rule('backend.update.verifying', 'Verifying SHA-256 checksum…'),
  rule('backend.update.installing', 'Installing VODKA v{0}…'),
  rule('backend.update.restarting', 'Updated to v{0} — restarting VODKA…'),
  rule('backend.update.upToDate', 'VODKA v{0} is already up to date'),
  rule('backend.update.missingZip', 'Release is missing vodka-win64.zip'),
  rule('backend.update.unknownHost', 'Refusing download from an unknown host'),
  rule(
    'backend.update.missingChecksums',
    'Release is missing SHA256SUMS.txt — cannot verify update integrity',
  ),
  rule('backend.update.unknownChecksumHost', 'Refusing checksums from an unknown host'),
  rule('backend.update.checksumsHttp', 'SHA256SUMS.txt download returned HTTP {0}'),
  rule('backend.update.downloadHttp', 'Update download returned HTTP {0}'),
  rule('backend.update.sizeLimit', 'Update archive exceeds size limit'),
  rule('backend.update.sizeLimitStream', 'Update archive exceeded size limit'),
  rule(
    'backend.update.hashMismatch',
    'SHA-256 mismatch for vodka-win64.zip: expected {expected}, got {actual}',
  ),
  rule('backend.update.replaceFailed', 'Could not replace {path} — close VODKA / the game before updating'),
  rule('backend.update.noFiles', 'Downloaded release archive contained no VODKA files'),
  rule('backend.update.memberSizeLimit', 'Archive member {path} exceeds size limit'),
  rule('backend.update.memberSizeLimitStream', 'Archive member {path} exceeded size limit'),
]

/**
 * Rules that translate part of a message. They run in order after the whole
 * message rules, so a longer sentence has to come before a shorter one it
 * contains.
 */
const PARTIAL_RULES: Rule[] = [
  // Operation names used inside "Starting …", "… finished" and the like.
  rule('backend.kind.shaders', 'Prepare Shaders', false),
  rule('backend.kind.profile', 'NVIDIA Shader Profile', false),

  // pcsetup.rs
  rule(
    'backend.setup.preset.seriesSTextures',
    'Series S and Texture Detail −2 levels (fixes textures staying black or blurry on 6 GB cards)',
    false,
  ),
  // pcsetup.rs
  rule(
    'backend.setup.memory.lowRam',
    '{0} GB RAM: 16 GB or more is needed; keep the pagefile System Managed and close other apps.',
    false,
  ),
  rule('backend.setup.memory.ram', '{0} GB RAM.', false),
  rule(
    'backend.setup.memory.lowDisk',
    'Only {0} GB free on the shader cache drive: keep at least 20 GB free.',
    false,
  ),
  rule('backend.setup.memory.disk', '{0} GB free on the shader cache drive.', false),
  rule(
    'backend.saves.kept',
    ' Your previous VODKA saves were kept in {path}.',
    false,
  ),
]

/** Translates one backend message; unknown messages are returned unchanged. */
export function backendText(text: string): string {
  if (locale() === 'en' || !text) return text
  for (const { pattern, key, params } of WHOLE_RULES) {
    const match = pattern.exec(text)
    if (match) return td(key, text, params(match))
  }
  let result = text
  for (const { pattern, key, params } of PARTIAL_RULES) {
    result = result.replace(pattern, (...args) => {
      const match = args.slice(0, -2) as unknown as RegExpExecArray
      return td(key, match[0], params(match))
    })
  }
  return result
}
