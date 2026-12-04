/**
 * 「桌宠配置」面板的全局部分：开关、语音、外观、物理、移动端、对话模型与落盘位置。
 *
 * 全部读写 state.globals（main 条目的全局字段），由 ./pets 的保存一并提交。
 * 卡片按 builder 数组返回，渲染时机由 ./pets 决定——这里不自己找容器。
 * @module dsh-pet/src/standalone/settings-page/script/globals
 */

/** 生成全局卡片片段。 */
export function globalsScript(): string {
  return `
function globalCards() {
  return [globalFlagsCard, voiceCard, fontCard, physicsCard, motionCard, modelCard, memoryCard, environmentCard, advancedCard];
}

function setGlobal(key, value) {
  state.globals[key] = value;
}

function globalFlagsCard() {
  const g = state.globals;
  return card('Global Settings', 'Applies to all pets when you save.', [
    toggleRow('g-notify', 'System Notifications', 'Show system notifications for completed turns, errors, and approval requests.', g.notificationsEnabled, (value) => setGlobal('notificationsEnabled', value)),
    toggleRow('g-notify-focused', 'Notify While Focused', 'Show notifications and read out work status even while this window is focused. Off by default.', g.notifyWhenFocused, (value) => setGlobal('notifyWhenFocused', value)),
    toggleRow('g-click', 'Click Sound', 'Play a sound when you click the pet.', g.clickSoundEnabled, (value) => setGlobal('clickSoundEnabled', value)),
    toggleRow('g-name-tip', 'Show Name on Hover', 'Show the pet’s name when you hover over it.', g.nameTooltipEnabled, (value) => setGlobal('nameTooltipEnabled', value)),
    toggleRow('g-auto-silent', 'Quiet Automated Tasks', 'Mute work status, voice, and notifications for scheduled tasks. Manual messages work as usual.', g.automationSilent, (value) => setGlobal('automationSilent', value)),
    toggleRow('g-whisper-image', 'Idle Chatter Memes', 'Show a meme with idle chatter.', g.whisperImageEnabled, (value) => setGlobal('whisperImageEnabled', value)),
    toggleRow('g-chat-image', 'Chat Memes', 'Let the model pick a meme that fits the conversation.', g.chatImageEnabled, (value) => setGlobal('chatImageEnabled', value)),
    toggleRow('g-chat-anim', 'Chat Animations', 'Let the model pick an animation to play during chat.', g.chatAnimationEnabled, (value) => setGlobal('chatAnimationEnabled', value)),
    toggleRow('g-confine', 'Keep on Current Screen', 'Keep roaming and throws on the current screen.', g.confineToScreen, (value) => setGlobal('confineToScreen', value)),
    toggleRow('g-tray', 'System Tray Icon', 'Show a tray icon in desktop mode. When disabled, use the taskbar to bring the pet back.', g.trayEnabled, (value) => setGlobal('trayEnabled', value)),
  ]);
}

function environmentCard() {
  const g = state.globals;
  const feedback = make('p', { class: 'fieldHint', text: '', hidden: true });
  const show = (text) => {
    feedback.textContent = text;
    feedback.hidden = false;
  };
  const input = make('input', { type: 'text', id: 'g-env-city', value: g.environmentCity || '' });
  input.placeholder = 'Leave blank to detect automatically';
  input.addEventListener('input', () => {
    setGlobal('environmentCity', input.value);
    markDirty(true);
    feedback.hidden = true;
  });
  // 检测走宿主已有的环境查询（不带 pet = 纯查询，不点亮气泡），把 IP 定位结果回填。
  // 必带 fresh=1：不带就会读到 10 分钟内的缓存定位，用户点了检测却拿到旧城市。
  // 必带 ip=1：不带就会把配置里已填的城市原样回显，检测按钮等于没作用。
  // 回填后不自动保存——用户可能还要改，统一走页面底部的保存。
  const detect = button('Detect', () => {
    detect.textContent = 'Detecting…';
    detect.disabled = true;
    callApi('POST', '/environment?fresh=1&ip=1')
      .then((facts) => {
        if (!facts || typeof facts.city !== 'string' || !facts.city) {
          show('Could not detect your city by IP. Enter it manually.');
          return;
        }
        input.value = facts.city;
        setGlobal('environmentCity', facts.city);
        markDirty(true);
        show('Detected: ' + facts.city + ' (Save to apply)');
      })
      .catch((error) => show('Detection failed: ' + (error && error.message ? error.message : String(error))))
      .finally(() => {
        detect.textContent = 'Detect';
        detect.disabled = false;
      });
  });
  return card('Weather & Location', 'Choose the city for weather checks. Leave it blank to detect your location by IP.', [
    fieldRow('g-env-city', 'City', make('div', { class: 'row' }, [input, detect]), 'Enter a city name, such as London or Taipei.'),
    feedback,
  ]);
}

function voiceCard() {
  const g = state.globals;
  // 运行时目录优先：宿主注册了 Edge / DeepSeek 就都列出来；拉不到回落构建期的内置清单
  const voices = state.voiceOptions && state.voiceOptions.length > 0
    ? state.voiceOptions
    : VOICES.map((voice) => ({ id: voice.id, name: voice.name, tag: voice.tag, provider: voice.provider }));
  const speechProviders = state.speechProviders || [];
  return card('Voice', 'Control each kind of voice playback separately. Voice, recognition provider, and volume are shared.', [
    toggleRow('g-voice', 'Speak Replies', 'Read out chat replies and chatter triggered from the pet menu or a slash command.', g.voiceEnabled, (value) => setGlobal('voiceEnabled', value)),
    selectField('g-voice-name', 'Voice', g.voiceName, voices.map((voice) => ({ value: voice.id, label: voice.name + (voice.tag ? ' · ' + voice.tag : ''), group: voice.provider })), (value) => setGlobal('voiceName', value)),
    numberField('g-voice-volume', 'Volume (0–1)', g.voiceVolume, (value) => setGlobal('voiceVolume', clampNumber(value, 0, 1, 1)), { min: 0, max: 1, step: 0.05 }),
    toggleRow('g-voice-whisper', 'Speak Idle Chatter', 'Read out automatic idle chatter.', g.voiceWhisperEnabled, (value) => setGlobal('voiceWhisperEnabled', value)),
    toggleRow('g-voice-todo', 'Speak To-do Reminders', 'Read out to-do reminders when they are due.', g.voiceTodoEnabled, (value) => setGlobal('voiceTodoEnabled', value)),
    toggleRow('g-voice-notify', 'Speak Work Updates', 'Read out completions, errors, and approval requests even when the page is hidden.', g.voiceNotifyEnabled, (value) => setGlobal('voiceNotifyEnabled', value)),
    selectField('g-speech-provider', 'Speech Recognition', g.speechProvider, speechProviders.map((item) => ({ value: item.id, label: item.name })), (value) => setGlobal('speechProvider', value), 'Choose a provider to transcribe recordings. Installed providers appear here. If the selected provider is unavailable, transcription reports an error.'),
  ]);
}

function fontCard() {
  const g = state.globals;
  return card('Appearance & Font', 'Font used for bubbles, tooltips, and chat.', [
    selectField('g-font-family', 'Font', g.font.family, FONT_IDS.map((id) => ({ value: id, label: id })), (value) => { g.font = Object.assign({}, g.font, { family: value }); }),
    numberField('g-font-size', 'Font Size (px)', g.font.size, (value) => { g.font = Object.assign({}, g.font, { size: clampNumber(value, 4, 200, 21) }); }, { min: 4, max: 200, step: 1, hint: 'Applies to bubbles and tooltips. Chat uses its own text size.' }),
    toggleRow('g-font-follow', 'Scale Text with Pet Size', 'Turn off to keep the font size fixed.', g.font.followPet, (value) => { g.font = Object.assign({}, g.font, { followPet: value }); }),
  ]);
}

function physicsCard() {
  const g = state.globals;
  return card('Drag & Throw Physics', 'Applies to all pets when you save.', [
    make('div', { class: 'grid2' }, [
      numberField('g-gravity', 'Gravity (px/s²)', g.physics.gravity, (value) => { g.physics = Object.assign({}, g.physics, { gravity: clampNumber(value, 0, 10000, 1400) }); }, { min: 0, max: 10000, step: 10 }),
      numberField('g-restitution', 'Wall Bounce (0–1)', g.physics.restitution, (value) => { g.physics = Object.assign({}, g.physics, { restitution: clampNumber(value, 0, 1, 0.78) }); }, { min: 0, max: 1, step: 0.01 }),
    ]),
    make('div', { class: 'grid2' }, [
      numberField('g-friction', 'Ground Friction (/s)', g.physics.groundFriction, (value) => { g.physics = Object.assign({}, g.physics, { groundFriction: clampNumber(value, 0, 30, 2.5) }); }, { min: 0, max: 30, step: 0.1 }),
      numberField('g-power', 'Throw Power', g.physics.throwPower, (value) => { g.physics = Object.assign({}, g.physics, { throwPower: clampNumber(value, 0.1, 5, 1) }); }, { min: 0.1, max: 5, step: 0.1 }),
    ]),
    toggleRow('g-ceiling', 'Ceiling Bounce', 'Turn off to let the pet fly past the top of the screen.', g.physics.ceilingBounce !== false, (value) => { g.physics = Object.assign({}, g.physics, { ceilingBounce: value }); }),
    toggleRow('g-collide', 'Pet Collisions', 'Pets bounce off each other when they collide in flight.', g.physics.petCollision !== false, (value) => { g.physics = Object.assign({}, g.physics, { petCollision: value }); }),
    toggleRow('g-spring', 'Springy Drag', 'On by default for a soft, springy drag. Turn off to follow the pointer directly. Throw power stays the same.', g.physics.dragSpring !== false, (value) => { g.physics = Object.assign({}, g.physics, { dragSpring: value }); }),
    toggleRow('g-tilt', 'Tilt in Flight', 'On by default. The pet tilts in the direction of travel and straightens up when it stops. The flight path stays the same.', g.physics.flightTilt !== false, (value) => { g.physics = Object.assign({}, g.physics, { flightTilt: value }); }),
  ]);
}

function motionCard() {
  const g = state.globals;
  const weights = g.animationWeights;
  const actionId = 'g-motion-action';
  const actionValue = () => String(Math.max(0, 100 - weights.idle - weights.turn - weights.move));
  const syncAction = () => {
    const node = byId(actionId);
    if (node) node.value = actionValue();
  };
  const weightField = (key, label) =>
    numberField('g-motion-' + key, label, weights[key], (value) => {
      const others = weights.idle + weights.turn + weights.move - weights[key];
      const max = Math.max(0, 100 - others);
      weights[key] = Math.round(Math.min(Math.max(value, 0), max));
      syncAction();
    }, { min: 0, max: 100, step: 1 });
  return card('Animation Frequency', 'Set the odds for idle, turning, and movement. Random actions use the remaining percentage. Pet packs can override these values.', [
    make('div', { class: 'grid2' }, [
      weightField('idle', 'Idle (%)'),
      weightField('turn', 'Turning (%)'),
      weightField('move', 'Movement (%)'),
      numberField(actionId, 'Random Actions (%, automatic)', actionValue(), () => {}, { min: 0, max: 100, step: 1, readOnly: true }),
    ]),
  ]);
}

function modelCard() {
  const g = state.globals;
  return card('Chat Context', 'Set how much history chat sends with each message. Choose the model in AI Provider settings.', [
    make('div', { class: 'grid2' }, [
      numberField('g-memory', 'Chat Memory Turns', g.chatMemoryRounds, (value) => setGlobal('chatMemoryRounds', Math.round(clampNumber(value, 0, 100, 0))), { min: 0, max: 100, step: 1, hint: 'Set to 0 to omit chat history.' }),
      numberField('g-image-limit', 'Chat Meme Limit', g.chatImageLimit, (value) => setGlobal('chatImageLimit', Math.round(clampNumber(value, 0, 50, 0))), { min: 0, max: 50, step: 1, hint: 'Set to 0 for unlimited.' }),
    ]),
  ]);
}

function memoryCard() {
  const g = state.globals;
  const memoryProviders = state.memoryProviders || [];
  const isPowerContext = g.memory.provider === POWERCONTEXT_ID;
  // PowerContext 的参数只属于它：选中别家时整块隐藏。用 hidden 切换而不是整卡重渲染——
  // 重渲染会把正在输入的光标位置丢掉。
  const details = make('div', { class: 'grid2', hidden: !isPowerContext }, [
    textField('g-pc-endpoint', 'PowerContext URL', g.memory.powercontext.endpoint, (value) => {
      g.memory.powercontext = Object.assign({}, g.memory.powercontext, { endpoint: value });
    }, { hint: 'Base URL of your PowerContext server, such as http://127.0.0.1:8000.' }),
    textField('g-pc-token', 'Access Token', g.memory.powercontext.token, (value) => {
      g.memory.powercontext = Object.assign({}, g.memory.powercontext, { token: value });
    }, { secret: true, hint: 'Leave blank if the server does not require authentication. The token is stored locally and kept out of logs.' }),
  ]);
  const optimize = make('div', { hidden: !isPowerContext }, [
    toggleRow('g-pc-optimize', 'Optimize Search Queries', 'Use a model to rewrite messages as search queries with context from the last two turns. Off by default.', g.memory.powercontext.optimizeQuery, (value) => {
      g.memory.powercontext = Object.assign({}, g.memory.powercontext, { optimizeQuery: value });
    }),
  ]);
  return card('Long-Term Memory', 'Choose a chat memory provider. The URL, token, and query settings apply to PowerContext.', [
    selectField('g-memory-provider', 'Memory Provider', g.memory.provider, memoryProviders.map((item) => ({ value: item.id, label: item.name })), (value) => {
      g.memory.provider = value;
      const show = value === POWERCONTEXT_ID;
      details.hidden = !show;
      optimize.hidden = !show;
    }, 'Built-in memory uses recent turns. Installed memory plugins add options here. If the selected provider is missing, the pet uses built-in memory.'),
    details,
    optimize,
  ]);
}

function pathRows() {
  const meta = state.meta || {};
  const rows = [];
  const pairs = [['User Configuration', meta.user], ['Built-in Defaults', meta.default], ['Animation Configuration', meta.animations], ['Memes', meta.memes], ['To-do Data', meta.todos], ['Logs', meta.logs]];
  for (const pair of pairs) {
    if (!pair[1]) continue;
    rows.push(make('div', { class: 'pathRow' }, [
      make('span', { class: 'pathKey', text: pair[0] }),
      make('span', { class: 'pathValue', text: String(pair[1]), title: String(pair[1]) }),
    ]));
  }
  if (Array.isArray(meta.storage)) {
    for (const item of meta.storage) {
      if (!item || !item.path) continue;
      rows.push(make('div', { class: 'pathRow' }, [
        make('span', { class: 'pathKey', text: item.exists === false ? 'Not Created' : 'Exists' }),
        make('span', { class: 'pathValue', text: String(item.path), title: String(item.path) }),
      ]));
    }
  }
  return rows.length ? rows : [make('p', { class: 'empty', text: 'File locations are unavailable.' })];
}

function advancedCard() {
  return card('Advanced', 'Find configuration files for manual editing or restore the built-in defaults.', [
    make('div', {}, pathRows()),
    make('div', { class: 'testRow' }, [button('Restore Built-in Defaults', syncFromDefault)]),
  ]);
}

async function syncFromDefault() {
  const confirmed = await confirmDialog({
    title: 'Restore Built-in Defaults',
    text: 'This replaces your current configuration. It cannot be undone.',
    confirmLabel: 'Replace',
    danger: true,
  });
  if (!confirmed) return;
  const status = byId('pet-status');
  setStatus(status, 'Restoring defaults…');
  try {
    const merged = await callApi('POST', '/config');
    initDrafts(merged);
    markDirty(false);
    renderPetsPanel();
    setStatus(status, 'Built-in defaults restored.', 'ok');
  } catch (error) {
    setStatus(status, error && error.message ? error.message : String(error), 'error');
  }
}
`;
}
