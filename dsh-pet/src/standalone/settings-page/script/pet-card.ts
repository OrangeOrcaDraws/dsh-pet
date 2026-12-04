/**
 * 单只宠物的卡片：选择器、增删与这只宠物的字段编辑（含头像行与人设）。
 *
 * 只改 state.pets 里的草稿，不直接写盘——保存与草稿装配见 ./pets。
 * @module dsh-pet/src/standalone/settings-page/script/pet-card
 */

/** 生成宠物卡片片段。 */
export function petCardScript(): string {
  return `
function petBar() {
  const list = currentPets();
  const options = list.map((pet, index) => ({ value: String(index), label: (pet.name || pet.id) + '（' + pet.id + '）' }));
  const picker = createSelect(options, String(state.petIndex), (value) => {
    state.petIndex = Number(value);
    renderPetsPanel();
  });
  picker.root.id = 'pet-picker';
  picker.root.firstElementChild.setAttribute('aria-label', 'Choose a Pet');
  return make('div', { class: 'petBar' }, [
    picker.root,
    button('Add', addPet),
    button('Delete', removePet, { danger: true }),
  ]);
}

function addPet() {
  const list = currentPets();
  let index = list.length + 1;
  let id = (state.entry === 'main' ? 'pet-' : '') + index;
  while (list.some((pet) => pet.id === id)) {
    index += 1;
    id = (state.entry === 'main' ? 'pet-' : '') + index;
  }
  list.push({
    id: id,
    name: 'New Pet',
    size: 462,
    display: 'none',
    balanceEnabled: true,
    whisperEnabled: true,
    workStatusEnabled: true,
    fixedEnabled: false,
    position: { corner: 'bottom-right', marginX: 40, marginY: 40 },
  });
  state.petIndex = list.length - 1;
  markDirty(true);
  renderPetsPanel();
}

async function removePet() {
  const list = currentPets();
  const pet = list[state.petIndex];
  if (!pet) return;
  if (list.length <= 1) {
    await confirmDialog({
      title: 'At Least One Pet Is Required',
      text:
        state.entry === 'main'
          ? 'The default pack needs at least one pet. An empty list is rejected and the built-in list is restored when you reopen settings.'
          : 'Each pack needs at least one pet.',
      confirmLabel: 'Got It',
      cancelLabel: null,
    });
    return;
  }
  const confirmed = await confirmDialog({
    title: 'Delete Pet',
    text: 'Delete “' + (pet.name || pet.id) + '”? Save to apply the change.',
    confirmLabel: 'Delete',
    danger: true,
  });
  if (!confirmed) return;
  list.splice(state.petIndex, 1);
  state.petIndex = Math.max(0, Math.min(state.petIndex, list.length - 1));
  markDirty(true);
  renderPetsPanel();
}

function petCard() {
  const list = currentPets();
  const pet = list[state.petIndex];
  if (!pet) {
    return card('Pet', null, [
      make('p', { class: 'empty', text: 'This pack is empty. Select Add to create a pet.' }),
      make('div', { class: 'testRow' }, [button('Add', addPet)]),
    ]);
  }
  if (!pet.position) pet.position = { corner: 'bottom-right', marginX: 40, marginY: 40 };
  const sizePercent = typeof pet.sizePercent === 'number' ? String(pet.sizePercent) : '';
  const children = [
    petBar(),
    avatarRow(pet),
    textField('pet-name', 'Display Name', pet.name || '', (value) => { pet.name = value; }),
    textField('pet-id', 'Pet ID', pet.id, (value) => { pet.id = value.trim(); }, { disabled: true, hint: 'The ID determines which assets and memory file the pet uses. It is fixed after creation.' }),
    make('div', { class: 'grid2' }, [
      numberField('pet-size', 'Pet Size (px)', pet.size, (value) => { pet.size = value; }, { min: 1, step: 1 }),
      textField('pet-size-percent', 'Screen Width (%)', sizePercent, (value) => {
        if (value.trim() === '') delete pet.sizePercent;
        else pet.sizePercent = Number(value);
      }, { hint: 'Leave blank to use the pixel size.' }),
    ]),
    selectField('pet-display', 'Show Pet In', pet.display, DISPLAYS.map((value) => ({ value: value, label: displayLabel(value) })), (value) => { pet.display = value; }, 'Choose whether the pet appears in the browser, on the desktop, in both, or stays hidden.'),
    make('div', { class: 'grid2' }, [
      selectField('pet-corner', 'Starting Corner', pet.position.corner, CORNERS.map((value) => ({ value: value, label: cornerLabel(value) })), (value) => { pet.position.corner = value; }),
      numberField('pet-margin-x', 'Horizontal Margin (px)', pet.position.marginX, (value) => { pet.position.marginX = value; }, { step: 1 }),
    ]),
    numberField('pet-margin-y', 'Vertical Margin (px)', pet.position.marginY, (value) => { pet.position.marginY = value; }, { step: 1 }),
    toggleRow('pet-balance', 'Balance Updates', 'Play an animation and show a bubble when the balance changes.', pet.balanceEnabled !== false, (value) => { pet.balanceEnabled = value; }),
    toggleRow('pet-whisper', 'Idle Chatter', 'Let the model generate a short line every so often. Turn off to save API usage.', pet.whisperEnabled !== false, (value) => { pet.whisperEnabled = value; }),
    toggleRow('pet-work', 'React to Work Status', 'Show animations and bubbles as the session progresses. Uses no model calls.', pet.workStatusEnabled !== false, (value) => { pet.workStatusEnabled = value; }),
    toggleRow('pet-fixed', 'Stay Put', 'Disable random turns and roaming. You can still drag the pet and play animations manually.', pet.fixedEnabled === true, (value) => { pet.fixedEnabled = value; }),
    make('div', { class: 'field' }, [
      make('label', { for: 'pet-persona', text: 'Pet Persona (optional)' }),
      personaWrap(pet),
      make('p', { class: 'fieldHint', text: personaHint() }),
      make('p', { class: 'fieldHint', text: 'The pet’s name and current time are added automatically.' }),
    ]),
  ];
  return card('Pet', 'Editing pets in ' + (state.entry === 'main' ? 'Default Pack' : state.entry) + '. Changes take effect when you save.', children);
}

/** 条目人设提示：占位符里放的就是条目人设正文，这里只说规则。 */
function personaHint() {
  if (state.prompts[state.entry]) return 'Leave blank to use the pack persona shown in gray.';
  return 'This pack has no persona. Leave blank to use no custom prompt.';
}

/** 人设输入框连同右下角的字数统计；占位符用条目人设全文。 */
function personaWrap(pet) {
  const wrap = make('div', { class: 'personaWrap' });
  const area = make('textarea', { id: 'pet-persona' });
  area.value = typeof pet.whisperPrompt === 'string' ? pet.whisperPrompt : '';
  area.maxLength = 4000;
  area.rows = 4;
  const entryPrompt = state.prompts[state.entry] || '';
  area.placeholder = entryPrompt || 'Leave blank for no custom prompt';
  const count = make('span', { class: 'personaCount', text: area.value.length + ' characters' });
  area.addEventListener('input', () => {
    const text = area.value.trim();
    if (text) pet.whisperPrompt = area.value;
    else delete pet.whisperPrompt;
    count.textContent = area.value.length + ' characters';
    markDirty(true);
  });
  wrap.append(area, count);
  return wrap;
}
`;
}
