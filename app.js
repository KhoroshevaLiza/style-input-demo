"use strict";

const states = [
  ["rest", "В покое"],
  ["hover", "При наведении"],
  ["active", "Активный"],
];
const views = { main: "Текст", field: "Область ввода", label: "Метка", size: "Размер" };
const defaultSize = { width: 316, height: 24 };
const contentWidth = 207;
const textStylePresets = {
  main: { title: "Основной текст", fontSize: 14, fontWeight: 400, italic: false },
  emphasized: { title: "Усиленный текст", fontSize: 16, fontWeight: 500, italic: false },
  secondary: { title: "Дополнительный текст", fontSize: 12, fontWeight: 400, italic: false },
  accent: { title: "Акцентный текст", fontSize: 16, fontWeight: 400, italic: true },
  large: { title: "Крупный текст", fontSize: 18, fontWeight: 400, italic: false },
};
const textColorPalettes = {
  text: ["#F6733C", "#313E78", "#DC2219", "#12A12C", "#ECB956", "#6757B7", "#000000", "#2562AA", "#8991A9", "#000000"],
  label: ["#F6733C", "#313E78", "#B8120A", "#067A1B", "#F3AA1C", "#4937A4", "#000000", "#2562AA", "#8991A9", "#000000"],
};
const sides = ["сверху", "справа", "снизу", "слева"];
const formats = [
  ["bold", "Полужирный", "&#xe6c3;"],
  ["italic", "Курсив", "&#xe6c6;"],
  ["underline", "Подчёркнутый", "&#xe6ce;"],
  ["strike", "Зачёркнутый", "&#xe6cb;"],
];
const fonts = ["Arial", "Courier New", "Georgia", "Inter", "Montserrat", "Open Sans", "Oswald", "PT Serif", "Times New Roman"];
const fontFallbacks = {
  "Courier New": "monospace",
  Georgia: "serif",
  Montserrat: "Century Gothic, sans-serif",
  "Open Sans": "Segoe UI, sans-serif",
  Oswald: "Arial Narrow, sans-serif",
  "PT Serif": "Georgia, serif",
  "Times New Roman": "serif",
};

function typography(color) {
  return { font: "Inter", fontSize: 14, bold: false, italic: false, underline: false, strike: false, color };
}

function defaultBorderColor(state) {
  return state === "rest" ? "#d2d6da" : "#8f99a3";
}

function fieldGeometry(state, preset = "transparent") {
  const filled = preset === "filled";
  const radius = filled ? 2 : 0;
  return {
    radius,
    radiusMode: "unified",
    cornerRadii: [radius, radius, radius, radius],
    borders: [0, 0, filled ? 0 : 1, 0],
    borderMode: "sides",
    borderWidth: filled ? 0 : 1,
    borderLine: "solid",
    borderAlpha: 100,
    background: filled ? "#FFFFFF" : null,
    backgroundAlpha: 100,
    shadow: null,
    borderColor: filled ? null : defaultBorderColor(state),
  };
}

function fieldStyle(state) {
  return {
    ...fieldGeometry(state),
    textPreset: null,
    align: "left",
    ...typography("#000000"),
  };
}

function isSelectionType(type) {
  return ["boolean", "booleanButtons", "list", "flag", "flagGroup", "radioGroup"].includes(type);
}

function hasSelectionBorder(type) {
  return type === "flag" || isOptionGroup(type);
}

const booleanButtonPresets = [
  ["round", "Круглая", 100], ["round-filled", "Круглая залитая", 100],
  ["rounded", "Со скруглением", 4], ["rounded-filled", "Со скруглением, залитая", 4],
  ["square", "Прямоугольная", 0], ["square-filled", "Прямоугольная залитая", 0],
  ["link", "Ссылка", 0], ["link-underlined", "Ссылка с подчёркиванием", 0],
];

const paleButtonColors = new Set(["#fff8f5", "#f5faff", "#f5fff7", "#fffcf5", "#fff5f5", "#f7f5ff", "#ffffff"]);

function filledButtonTextColor(background) {
  return paleButtonColors.has(background.toLowerCase()) ? "#000000" : "#ffffff";
}

function booleanButtonStyle(state, preset, { color, alpha }) {
  const radius = booleanButtonPresets.find(([id]) => id === preset)[2];
  const link = preset.startsWith("link");
  const filled = preset.endsWith("-filled");
  const accent = state !== "rest" && color.toLowerCase() === "#529edc" ? "#0065b8" : color;
  return {
    radius, radiusMode: "unified", cornerRadii: Array(4).fill(radius),
    borderColor: link || filled ? null : accent, borderAlpha: alpha,
    borderWidth: 1, borders: [1, 1, 1, 1], borderMode: "unified", borderLine: "solid",
    background: link ? null : filled ? accent : state === "active" ? "#f5faff" : "#ffffff",
    backgroundAlpha: filled ? alpha : 100, shadow: null,
    color: link ? accent : filled ? filledButtonTextColor(accent) : "#000000",
    colorAlpha: link ? alpha : 100,
    underline: preset === "link-underlined",
  };
}

const defaultBooleanButtonColor = { color: "#529edc", alpha: 100 };

function selectionStyle(type, state) {
  const color = type === "boolean" || type === "list"
    ? (state === "rest" ? "#2562aa" : "#163e6f")
    : type === "radioGroup" && state !== "active" ? "#8991a9" : "#000000";
  return {
    color,
    underline: ["boolean", "list"].includes(type) ? state !== "rest" : type === "radioGroup" && state === "hover",
    borderColor: type === "radioGroup" && state !== "rest" ? "#ff7033"
      : state === "hover" && (type === "flag" || type === "flagGroup") ? defaultBorderColor(state) : "#d2d6da",
    ...(type === "boolean" ? { icon: { color: "#298e3c", size: 24, gap: 4 } } : {}),
    ...(hasSelectionBorder(type) && state === "active" ? { marker: { color: type === "radioGroup" ? "#ff7033" : "#cc3d00" } } : {}),
  };
}

const widgetTypes = {
  text: {
    title: "Текст", placeholder: "Введите значение", previewLabel: "Предпросмотр текстового поля",
    maximum: { name: "Организация.Название", defaultValue: "Микропредприятие", placeholder: "Любые важные детали", label: "Примечание" },
  },
  number: {
    title: "Число", placeholder: "Введите число", previewLabel: "Предпросмотр числового поля", inputMode: "decimal",
    maximum: { name: "КоличествоПопыток", defaultValue: "10", placeholder: "Число до 5 знаков", label: "Количество попыток" },
  },
  date: {
    dateFormat: "ДД.ММ.ГГ",
    title: "Дата", placeholder: "", previewLabel: "Предпросмотр поля даты", inputMode: "numeric",
    maximum: { name: "ДатаВизита", defaultValue: "12.12.24", placeholder: "Доступные дни", label: "Дата визита" },
  },
  datetime: {
    title: "Дата и время", placeholder: "", previewLabel: "Предпросмотр поля даты и времени", inputMode: "numeric",
    dateFormat: "ДД.ММ.ГГ ЧЧ:ММ",
    maximum: { name: "ДатаВремяВизита", defaultValue: "12.12.24 12:35", placeholder: "Доступные дни", label: "Дата и время визита" },
  },
  time: {
    title: "Время", placeholder: "", previewLabel: "Предпросмотр поля времени", inputMode: "numeric",
    dateFormat: "ЧЧ:мм",
    maximum: { name: "ВремяВстречи", defaultValue: "12:35", placeholder: "Удобное для вас время", label: "Время встречи" },
  },
  period: {
    title: "Период", placeholder: "", previewLabel: "Предпросмотр поля периода", inputMode: "numeric",
    dateFormat: "ДД.ММ.ГГ-ДД.ММ.ГГ",
    maximum: { name: "ПериодНачислений", defaultValue: "12.12.24 - 12.12.25", label: "Период начислений" },
  },
  mask: {
    title: "Маска", placeholder: "Введите значение", previewLabel: "Предпросмотр поля с маской",
    maximum: { name: "СНИЛС.Номер", maskPattern: "ddd-ddd-ddd dd", defaultValue: "123-456-789 01", placeholder: "Номер", label: "СНИЛС" },
  },
  phone: {
    title: "Телефон", placeholder: "Введите телефон", previewLabel: "Предпросмотр телефонного поля", inputMode: "tel",
    maximum: { name: "НомерТелефона", defaultValue: "+7 (123) 456-78-90", placeholder: "Номер для связи", label: "Телефон" },
  },
  ip: {
    title: "IP-адрес", placeholder: " . . .", previewLabel: "Предпросмотр поля IP-адреса", inputMode: "decimal",
    maximum: { name: "IPАдрес", defaultValue: "255.255.5.7", label: "IP-адрес" },
  },
  fullName: {
    title: "ФИО", placeholder: "", previewLabel: "Предпросмотр поля ФИО",
    maximum: { name: "ФИО", nameParts: ["Чекшезеров", "Сергей", "Иванович"], label: "Пользователь" },
  },
  boolean: {
    title: "Логическое", placeholder: "", previewLabel: "Предпросмотр логического поля",
    maximum: { name: "ДокументПодписан", defaultValue: "yes", label: "Документ подписан" },
  },
  booleanButtons: {
    title: "Логическое", placeholder: "", previewLabel: "Предпросмотр логического поля с кнопками",
    maximum: { name: "ДокументПодписан", label: "Документ подписан" },
  },
  employee: {
    title: "Сотрудники", placeholder: "", previewLabel: "Предпросмотр поля «Сотрудники»",
    maximum: { name: "Участники", defaultValue: "Миронова Анна", placeholder: "Участники рассылки", label: "Сотрудники" },
  },
  flag: {
    title: "Флаг", placeholder: "", previewLabel: "Предпросмотр флага",
    maximum: { name: "ТребуетсяНовыйАккаунт", defaultValue: "yes", label: "Создать аккаунт", flagText: "Согласен" },
  },
  list: {
    title: "Список", placeholder: "Не выбрано", previewLabel: "Предпросмотр списка",
    maximum: { name: "Продукты", label: "Товары", placeholder: "Выберите продукты", listOptions: ["Батон", "Крупа", "Молоко", "Шоколад"], listDefaults: [1, 2], listSorted: true },
  },
  flagGroup: {
    title: "Группа флагов", placeholder: "", previewLabel: "Предпросмотр группы флагов",
    maximum: { name: "Продукты", label: "Товары", listOptions: ["Батон", "Крупа", "Молоко"], listDefaults: [1] },
  },
  radioGroup: {
    title: "Радиогруппа", placeholder: "", previewLabel: "Предпросмотр радиогруппы",
    maximum: { name: "Продукты", label: "Товары", listOptions: ["Батон", "Крупа", "Молоко"], listDefaults: [1] },
  },
  money: {
    title: "Деньги", placeholder: "Введите число", previewLabel: "Предпросмотр денежного поля", inputMode: "decimal",
    maximum: { name: "СуммаКорзины", defaultValue: "1000", placeholder: "Число до 5 знаков", label: "Сумма" },
  },
};

function isOptionGroup(type) {
  return type === "flagGroup" || type === "radioGroup";
}

function createWidget(type) {
  return {
    type,
    name: "",
    defaultValue: "",
    ...(type === "flag" ? { flagText: "", flagTextSide: "right" } : {}),
    ...(["flag", "flagGroup"].includes(type) ? { checkboxSize: "s" } : {}),
    ...(type === "list" || isOptionGroup(type) ? { listOptions: type === "radioGroup" ? ["Первый", "Второй"] : ["Первый"], listDefaults: [], listSorted: false, listVisibleCount: 6 } : {}),
    ...(type === "fullName" ? { nameParts: ["", "", ""] } : {}),
    ...(type === "phone" ? { phone: { mode: "mobile", flag: "left" } } : {}),
    ...(type === "mask" ? { maskPattern: "" } : {}),
    ...(widgetTypes[type].dateFormat ? { dateFormat: widgetTypes[type].dateFormat, dateValueFormat: widgetTypes[type].dateFormat } : {}),
    label: { text: "", placement: "left", gap: 8, ...typography("#8991a9") },
    placeholder: "",
    limitLength: "10",
    limitPattern: String.raw`/^(a-z0-9_\.-]+)@`,
    preset: "transparent",
    accented: false,
    ...(type === "booleanButtons" ? { buttonPreset: "round", buttonColor: { ...defaultBooleanButtonColor } } : {}),
    size: {
      width: null, height: null, heightHint: defaultSize.height, horizontal: "default", vertical: "default",
      outlineWidth: defaultSize.width,
      dimensionModes: { width: "fill", height: "auto" },
      heightOffset: 0,
      outer: { x: 0, y: 0, expanded: false, sides: [0, 0, 0, 0] },
      inner: { x: 0, y: 0, expanded: false, sides: [0, 0, 0, 0] },
      inset: { x: isOptionGroup(type) ? 12 : 0, y: 0, expanded: false, sides: [0, 0, 0, 0] },
      ...(type === "booleanButtons" ? {
        buttonInset: 12,
        buttonInner: { x: 12, y: 0, expanded: false, sides: [0, 12, 0, 12] },
        buttonGap: 8,
      } : {}),
    },
    styles: Object.fromEntries(states.map(([state]) => [state, {
      ...fieldStyle(state),
      ...(isSelectionType(type) ? selectionStyle(type, state) : {}),
      ...(type === "booleanButtons" ? booleanButtonStyle(state, "round", defaultBooleanButtonColor) : {}),
      ...(widgetTypes[type].dateFormat && type !== "time" ? { calendar: { color: "#8991a9", colorAlpha: 100, size: 24, gap: 8 } } : {}),
    }])),
  };
}

let widget = createWidget("text");
let defaultWidget = JSON.stringify(widget);
const resetWidgetButton = document.querySelector("[data-reset-widget]");
const ui = { view: "main", state: "rest", menu: "", added: new Set() };
const defaultShadow = { color: "#000000", alpha: 14, x: 0, y: 0, blur: 8, spread: 0 };
const shadowParameters = [
  ["x", "X", -10], ["y", "Y", -10], ["blur", "Блюр", 0], ["spread", "Размах", -10],
];
let shadowDraft = null;
const footerOptions = [
  ["variable", "Переменная", 20, 9],
  ["limits", "Ограничения", 21, 20],
  ["appearance", "Оформление", 18, 20],
  ["visibility", "Видимость", 20, 19],
  ["multiline", "Многострочное", 20, 15],
  ["timeFormat", "Формат"],
  ["phoneFormat", "Формат"],
  ["fullNameTwoRows", "В 2 строки", 20, 15],
  ["listMultiple", "Множественный выбор"],
  ["listSearch", "Поиск по вариантам"],
  ["hint", "Подсказка", 20, 15],
  ["flagText", "Текст флага", 20, 15],
  ["flagHorizontal", "Горизонтальная ориентация"],
  ["description", "Описание", 20, 20],
];
const textLimitOptions = [
  ["required", "Заполнять обязательно"],
  ["length", "Количество символов"],
  ["pattern", "Вводимые символы"],
  ["validation", "Валидация"],
];
const numberLimitOptions = [
  ["required", "Заполнять обязательно"],
  ["grouping", "Разделители триад"],
  ["integer", "Целая часть"],
  ["fraction", "Дробная часть"],
  ["validation", "Валидация"],
];
const moneyLimitOptions = [
  ["required", "Заполнять обязательно"],
  ["positive", "Только положительные"],
  ["integer", "Целая часть"],
  ["noCoins", "Без копеек"],
  ["validation", "Валидация"],
];
const numericLimitOptions = { number: numberLimitOptions, money: moneyLimitOptions };

const dateLimitOptions = textLimitOptions.filter(([id]) => id === "required" || id === "validation");

function widgetFooterOptions() {
  return footerOptions.filter(([id]) =>
    (id !== "multiline" || widget.type === "text") &&
    (id !== "hint" || !hasCompactLabelMenu()) && (id !== "timeFormat" || widget.type === "time") &&
    (id !== "phoneFormat" || widget.type === "phone") &&
    (id !== "fullNameTwoRows" || widget.type === "fullName") &&
    (id !== "flagText" || widget.type === "flag") &&
    (id !== "flagHorizontal" || isOptionGroup(widget.type)) &&
    (id !== "listMultiple" || ["list", "employee"].includes(widget.type)) &&
    (id !== "listSearch" || widget.type === "list"));
}
function widgetLimitOptions() {
  if (widget.type === "list") return [dateLimitOptions[0], ["listVisible", "Выводимые варианты"], dateLimitOptions[1]];
  if (widget.type === "employee") return [dateLimitOptions[0], ["employeePosition", "С учетом должности"], dateLimitOptions[1]];
  return widgetTypes[widget.type].dateFormat || ["mask", "phone", "ip", "fullName"].includes(widget.type) || isSelectionType(widget.type) ? dateLimitOptions : numericLimitOptions[widget.type] ?? textLimitOptions;
}
const appearanceParts = ["field", "size", "label"];
let separateAppearance = document.querySelector('input[name="appearance-mode"]:checked')?.value === "separate";
const metadataTextFields = {
  mask: { path: "maskPattern", title: "Маска", label: "Шаблон маски", caption: "маска" },
  defaultValue: { path: "defaultValue", title: "Значение по умолчанию", label: "Значение по умолчанию", caption: "по умолчанию" },
  hint: { path: "placeholder", title: "Подсказка", label: "Подсказка", caption: "подсказка", remove: "Убрать подсказку" },
  flagText: { path: "flagText", title: "Текст флага", label: "Текст флага", caption: "текст", remove: "Убрать текст флага" },
  label: { path: "label.text", title: "Название", label: "Текст метки", caption: "название" },
};
const content = document.querySelector("#settings-content");
const layout = document.querySelector(".widget-layout");
const preview = document.querySelector("#widget-preview");
const previewFrame = document.querySelector(".widget-frame");
const previewLabel = document.querySelector("#preview-label");
const previewText = document.querySelector("#preview-text");
let previewDateInput = null;
const previewInputWrap = previewText.parentElement;
const previewEmployeeIcon = document.querySelector(".employee-directory-icon");
const previewEmployeeReset = document.querySelector(".preview-employee-reset");
const previewBoolean = document.querySelector(".preview-boolean");
const previewFlag = document.querySelector(".preview-flag");
const previewFlagGroup = document.querySelector(".preview-flag-group");
let previewFlagGroupMarkup = "";
const previewList = document.querySelector(".preview-list");
let listEdit = null;
const previewFullName = document.querySelector(".preview-full-name");
const previewNameParts = [...previewFullName.querySelectorAll("input")];
const previewPeriodEnd = document.querySelector("#preview-period-end");
const previewPeriodEndWrap = previewPeriodEnd.parentElement;
const previewPeriodDash = document.querySelector("#preview-period-dash");
const previewCalendar = document.querySelector(".preview-calendar");
const previewPhoneFlag = document.querySelector(".preview-phone-flag");

function setPreviewValue(value) {
  const [start, end = ""] = widget.type === "period" ? periodEndpoints(value) : [value];
  previewText.value = start;
  previewPeriodEnd.value = end;
}

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function modelAt(path) {
  return path.split(".").reduce((value, key) => value[key], widget);
}

function setModel(path, value) {
  const keys = path.split(".");
  const key = keys.pop();
  const model = keys.length ? modelAt(keys.join(".")) : widget;
  model[key] = value;
}

function numberInput(path, label, min, max, placeholder) {
  return `<input class="compact" type="number" data-model="${path}" aria-label="${label}" min="${min}" max="${max}" value="${modelAt(path) ?? ""}"${placeholder === undefined ? "" : ` placeholder="${placeholder}"`}>`;
}

function sideInputs(path, label, max, horizontalOnly = false) {
  const indexes = horizontalOnly ? [3, 1] : [0, 1, 2, 3];
  return `<div class="border-values${horizontalOnly ? " horizontal-sides" : ""}">${indexes.map(index =>
    numberInput(path + "." + index, label + " " + sides[index], 0, max)).join("")}</div>`;
}

function textInput(path, label, placeholder = "") {
  return `<input class="wide field-name" data-model="${path}" aria-label="${label}" placeholder="${placeholder}" value="${escapeHtml(modelAt(path))}">`;
}

function selectInput(path, label, entries, className = "") {
  const current = modelAt(path);
  const options = entries.map(([value, text]) =>
    `<option value="${value}" ${value === current ? "selected" : ""}>${text}</option>`).join("");
  return `<select class="${className}" data-model="${path}" aria-label="${label}">${options}</select>`;
}

function row(label, controls) {
  return `<div class="row"><span class="row-label">${label}</span>${controls}</div>`;
}

function arrow(view) {
  return `<button class="arrow" type="button" data-view="${view}" aria-label="Открыть настройки «${views[view]}»"><img src="assets/settings-chevron.svg" width="5" height="12" alt=""></button>`;
}

function swatch(color, className = "") {
  return color === "transparent"
    ? `<span class="swatch transparent ${className}" aria-hidden="true"></span>`
    : `<span class="swatch ${className}" style="background:${color}" aria-hidden="true"></span>`;
}

function fontFamily(font) {
  return `"${font}", ${fontFallbacks[font] || "sans-serif"}`;
}

function fontPicker(path) {
  const selected = modelAt(path);
  return `<span class="font-picker" data-font-path="${path}">
    <button class="font-picker-trigger" type="button" data-text-styles aria-expanded="false" aria-controls="font-family-menu" aria-label="Шрифт: ${selected}" style='font-family:${fontFamily(selected)}'>${selected}</button>
    <span class="font-picker-menu" id="font-family-menu" role="group" aria-label="Выбор шрифта" hidden>
      ${fonts.map(font => `<button class="font-picker-option" type="button" data-font-option="${font}" aria-pressed="${font === selected}" style='font-family:${fontFamily(font)}'>${font}</button>`).join("")}
      <span class="font-picker-footer" aria-hidden="true"><span class="font-picker-more"><i></i><i></i><i></i></span></span>
    </span>
  </span>`;
}

const textAlignments = [["left", "По левому краю"], ["center", "По центру"], ["right", "По правому краю"], ["justify", "По ширине"]];

function alignmentPicker(path) {
  const selected = modelAt(path);
  return `<span class="alignment-control" data-alignment-path="${path}">
    <button class="alignment-trigger" type="button" data-text-styles aria-label="Выравнивание текста" aria-expanded="false" aria-controls="alignment-menu">
      <span class="alignment-icon" data-align="${selected}" aria-hidden="true"></span>
    </button>
    <span class="alignment-menu" id="alignment-menu" role="group" aria-label="Настройки выравнивания" hidden>
      ${textAlignments.map(([id, title]) => `<button class="alignment-option" type="button" data-alignment-option="${id}" aria-label="${title}" aria-pressed="${id === selected}"><span class="alignment-icon" data-align="${id}" aria-hidden="true"></span></button>`).join("")}
    </span>
  </span>`;
}

function fontControls(path, alignment = false) {
  const buttons = formats.map(([key, name, text]) =>
    `<button class="format ${key}" type="button" data-format="${path}.${key}" aria-label="${name}" aria-pressed="${modelAt(path)[key]}">${text}</button>`).join("");
  return `<div class="card font-card">
    <div class="font-heading"><strong>Шрифт</strong> ${textStylePicker("detail", path)}</div>
    <div class="row font-row">${fontPicker(path + ".font")}
    ${numberInput(path + ".fontSize", "Размер шрифта", 8, 72)}</div>
    <div class="row font-tools">${buttons}${alignment ? alignmentPicker(path + ".align") : ""}
    <span class="font-color">${textColorButton(path)}</span></div>
  </div>`;
}

function inlineIcon(id, width, height, className = "inline-icon") {
  return `<svg class="${className}" width="${width}" height="${height}" aria-hidden="true"><use href="#icon-${id}"></use></svg>`;
}

function footerIcon([id, , width, height]) {
  if (id === "flagHorizontal") return '<span class="time-format-icon" aria-hidden="true">&#xeb1a;</span>';
  if (id === "listMultiple" || id === "listSearch") return `<span class="time-format-icon" aria-hidden="true">${id === "listMultiple" ? "&#xe644;" : "&#xe662;"}</span>`;
  if (id === "fullNameTwoRows") return inlineIcon("footer-multiline", width, height);
  if (id === "phoneFormat") return '<span class="time-format-icon" aria-hidden="true">&#xe636;</span>';
  if (id === "timeFormat") return '<span class="time-format-icon" aria-hidden="true">&#xeb5b;</span>';
  if (id === "validation") return '<span class="validation-icon">!</span>';
  if (id === "required") return "∗";
  return inlineIcon("footer-" + (id === "flagText" ? "hint" : id), width, height);
}

function availableFooterOptions() {
  return widgetFooterOptions().filter(([id]) =>
    (id !== "hint" || canShowHint()) && !ui.added.has(id) &&
    (id !== "appearance" || !appearanceParts.every(hasAppearancePart)) &&
    (id !== "limits" || widgetLimitOptions().some(([key]) => !ui.added.has(key))));
}

function hasAppearancePart(part) {
  return ui.added.has("appearance") || ui.added.has(`appearance-${part}`);
}

function appearanceShortcut() {
  if (!separateAppearance) return null;
  const remaining = appearanceParts.filter(part => !hasAppearancePart(part));
  if (remaining.length !== 1) return null;
  const [part] = remaining;
  const options = {
    field: ["appearance", "Оформление области ввода", 18, 20],
    size: ["appearance-size", "Размер", 18, 18],
    label: ["appearance", "Оформление метки", 18, 20],
  };
  return { part, option: options[part] };
}

function appearanceMenuItems() {
  return appearanceParts.filter(part => !hasAppearancePart(part)).map(part =>
    `<button class="add-menu-item" type="button" data-appearance-part="${part}">${views[part]}</button>`).join("");
}

function appearanceCommand(option, labeled) {
  const shortcut = appearanceShortcut();
  if (shortcut) {
    return `<button class="command appearance-command" type="button" data-appearance-part="${shortcut.part}" title="${shortcut.option[1]}" aria-label="${shortcut.option[1]}">${commandContent(shortcut.option, labeled)}</button>`;
  }
  return footerPopup(option, appearanceMenuItems(), "Закрыть меню оформления", labeled);
}

function remainingLimitOptions() {
  return widgetLimitOptions().filter(([id]) => !ui.added.has(id));
}

function limitsMenuItems() {
  return remainingLimitOptions()
    .map(([id, title]) => `<button class="add-menu-item" type="button" data-add="${id}">${title}</button>`).join("");
}

function footerPopup(option, items, closeLabel, labeled) {
  const [id, title] = option;
  const menuId = id === "limits" ? "footer-limits-menu" : "appearance-menu";
  return `<span class="footer-popup-anchor">
    <button class="command ${id}-command" type="button" data-text-styles title="${title}" aria-label="${title}" aria-controls="${menuId}" aria-expanded="false">${commandContent(option, labeled)}</button>
    <span class="text-style-menu footer-popup" id="${menuId}" role="group" aria-label="${title}" hidden>
      <span class="add-menu-items">${items}</span>
      <button class="text-style-close" type="button" data-close-text-styles aria-label="${closeLabel}">${inlineIcon("close", 12, 12)}</button>
    </span>
  </span>`;
}

function canShowHint() {
  return widget.label.placement === "left" || widget.label.placement === "above";
}

const labelPlacements = [
  ["left", "В метке слева", 9],
  ["above", "В метке сверху", 12],
  ["small-above", "С малой меткой сверху", 10],
  ["none", "Без метки", 11],
];

function hasCompactLabelMenu() {
  return isOptionGroup(widget.type) || ["period", "ip", "fullName", "boolean", "booleanButtons", "flag"].includes(widget.type);
}

function labelPlacementPicker() {
  const selected = widget.label.placement;
  const compactMenu = hasCompactLabelMenu();
  const placements = compactMenu ? labelPlacements.filter(([placement]) => placement !== "small-above") : labelPlacements;
  const icon = (placement, height) => compactMenu && placement === "none"
    ? `<span class="period-none-icon"><img src="assets/period-no-label.svg" width="14" height="14" alt=""></span>` :
    `<img src="assets/label-${placement === "none" ? "placement" : placement}.svg" width="20" height="${height}" alt="">`;
  const options = placements.map(([placement, title, height]) =>
    `<button class="add-menu-item label-placement-option" type="button"
      data-label-placement="${placement}" aria-pressed="${placement === selected}">
      <span class="menu-icon">${icon(placement, height)}</span>
      <span>${title}</span>
    </button>`);
  const [, title, height] = placements.find(([placement]) => placement === selected);
  return `<span class="label-placement">
    <button class="metadata-text-icon" type="button" data-text-styles data-placement="${selected}"
      aria-label="Расположение метки" title="${title}" aria-expanded="false"
      aria-controls="label-placement-menu">${icon(selected, height)}</button>
    <span class="text-style-menu label-placement-menu${compactMenu ? " period-placement-menu" : ""}" id="label-placement-menu" role="group" aria-labelledby="label-placement-title" hidden>
      <span class="add-menu-header">
        <span id="label-placement-title">Отображение</span>
        <button class="add-menu-close" type="button" data-close-text-styles aria-label="Закрыть меню расположения метки"><img src="assets/close.svg" width="12" height="12" alt=""></button>
      </span>
      <span class="text-style-options">${(compactMenu ? options : options.slice(0, 2)).join("")}</span>
      ${compactMenu ? "" : `<span class="label-placement-heading">В области ввода</span>
      <span class="text-style-options">${options.slice(2).join("")}</span>`}
    </span>
  </span>`;
}

function flagTextPicker() {
  const icon = side => `<img class="flag-side-icon ${side}" src="assets/label-left.svg" width="20" height="9" alt="">`;
  return `<span class="label-placement">
    <button class="metadata-text-icon" type="button" data-text-styles aria-label="Расположение текста флага" aria-expanded="false" aria-controls="flag-text-menu">${icon(widget.flagTextSide)}</button>
    <span class="text-style-menu flag-text-menu position-menu" id="flag-text-menu" role="group" aria-label="Расположение текста флага" hidden>
      <span class="text-style-options">${[["left", "Слева"], ["right", "Справа"]].map(([side, title]) => `<button class="add-menu-item label-placement-option" type="button" data-flag-text-side="${side}" aria-pressed="${widget.flagTextSide === side}"><span class="menu-icon">${icon(side)}</span><span>${title}</span></button>`).join("")}</span>
      <button class="text-style-close" type="button" data-close-text-styles aria-label="Закрыть меню">${inlineIcon("close", 12, 12)}</button>
    </span>
  </span>`;
}

function metadataTextRow(id) {
  const { path, title, label, caption, remove } = metadataTextFields[id];
  if (id === "defaultValue" && widget.type === "employee") {
    const value = widget.defaultValue;
    return `<div class="metadata-text-row employee-default-row">
      <button class="name-row" type="button" data-toggle-employee-default aria-label="${label}" aria-pressed="${Boolean(value)}">
        <span>${escapeHtml(value || title)}</span>
      </button>
      ${value ? '<button class="border-reset metadata-text-reset" type="button" data-reset-employee-default aria-label="Сбросить значение по умолчанию"><img src="assets/border-reset.svg" width="9" height="9" alt=""></button>' : ""}
      ${value ? `<span class="name-caption">${caption}</span>` : ""}
      <span class="name-icon" aria-hidden="true">&#xea90;</span>
    </div>`;
  }
  return `<div class="metadata-text-row${id === "defaultValue" ? " default-value-row" : ""}">
    <span class="metadata-text-control${id === "label" ? " with-icon" : id === "flagText" ? " flag-text-control" : ""}"${id === "label" ? ` style="--label-text-color:${colorFill(widget.label.color, widget.label.colorAlpha ?? 100)}"` : ""}>
      ${textInput(path, label, title)}
      ${caption ? `<span class="metadata-text-caption" aria-hidden="true">${caption}</span>` : ""}
      ${id === "label" ? labelPlacementPicker() : ""}
      ${id === "flagText" ? flagTextPicker() : ""}
    </span>
    ${remove ? `<button class="border-reset metadata-text-reset" type="button" data-remove-text="${id}" aria-label="${remove}"><img src="assets/border-reset.svg" width="9" height="9" alt=""></button>` : ""}
  </div>`;
}

function footerMenu() {
  return `<div class="add-menu" id="add-menu" role="group" aria-label="Добавить">
    <button class="text-style-close" type="button" data-menu-close aria-label="Закрыть меню">${inlineIcon("close", 12, 12)}</button>
    <div class="add-menu-items">${availableFooterOptions().map(option => {
      const [id] = option;
      const shortcut = id === "appearance" ? appearanceShortcut() : null;
      const limits = id === "limits" ? remainingLimitOptions() : [];
      const singleLimit = limits.length === 1 ? limits[0] : null;
      const displayed = shortcut?.option ?? (singleLimit ? [id, singleLimit[1], option[2], option[3]] : option);
      const hasSubmenu = limits.length > 1 || (id === "appearance" && separateAppearance && !shortcut);
      const submenuId = `${id}-submenu`;
      const action = shortcut ? `data-appearance-part="${shortcut.part}"`
        : `data-add="${singleLimit?.[0] ?? id}"`;
      const item = `<button class="add-menu-item" type="button" ${action}${hasSubmenu ? ` aria-controls="${id === "limits" ? "limits-menu" : submenuId}"` : ""}>
        <span class="menu-icon" aria-hidden="true">${footerIcon(displayed)}</span>
        <span>${displayed[1]}</span>${hasSubmenu ? inlineIcon("footer-chevron", 7, 12, "menu-chevron") : ""}
      </button>`;
      if (id === "appearance" && hasSubmenu) return `<div class="limits-option">${item}
        <div class="limits-menu appearance-submenu" id="${submenuId}" role="group" aria-label="Свойства оформления">
          <div class="limits-menu-panel">${appearanceMenuItems()}</div>
        </div>
      </div>`;
      return hasSubmenu ? `<div class="limits-option">${item}
        <div class="limits-menu" id="limits-menu" role="group" aria-label="Ограничения">
          <div class="limits-menu-panel">${limitsMenuItems()}</div>
        </div>
      </div>` : item;
    }).join("")}</div>
  </div>`;
}

function presetTypography(key) {
  const { fontSize, fontWeight, italic } = textStylePresets[key];
  const { color, ...base } = typography("");
  return { ...base, fontSize, fontWeight, italic };
}

function applyTextPreset(style, key) {
  Object.assign(style, presetTypography(key), { textPreset: key });
  if ("align" in style) style.align = "left";
}

function fontOverrides(style, key, base = presetTypography(key)) {
  const changes = [];
  if (style.fontSize !== base.fontSize) changes.push(`Размер текста - ${style.fontSize}px`);
  if (style.bold !== base.bold) changes.push(`Жирность - ${style.bold ? "жирный" : "нормальная"}`);
  if (style.italic !== base.italic) changes.push(`Стиль текста - ${style.italic ? "курсив" : "нормальный"}`);
  if (style.underline !== base.underline || style.strike !== base.strike) {
    const decorations = [style.underline && "подчеркнутый", style.strike && "зачеркнутый"].filter(Boolean);
    changes.push(`Декорирование текста - ${decorations.join(", ") || "нет"}`);
  }
  if (style.align && style.align !== "left") {
    const [, title] = textAlignments.find(([value]) => value === style.align);
    changes.push(`Выравнивание - ${title.toLowerCase()}`);
  }
  if (style.font !== base.font) changes.push(`Шрифт - ${style.font}`);
  return changes;
}

function overrideNotice(changes, id, kind = "font") {
  if (!changes.length) return "";
  return `<span class="font-overrides${kind !== "font" ? ` ${kind}-overrides` : ""}">
    <button class="font-overrides-trigger" type="button" aria-label="${kind === "size" ? "Размер изменён" : "Параметры стиля переопределены"}" aria-describedby="${id}-changes"></button>
    <span class="font-overrides-panel">
      <button class="add-menu-close font-overrides-close" type="button" data-close-font-overrides aria-label="Закрыть подсказку"><img src="assets/close.svg" width="12" height="12" alt=""></button>
      <span class="font-overrides-heading">Изменены:</span>
      <span class="font-override-list" id="${id}-changes">${changes.map(change => `<span>${change}</span>`).join("")}</span>
      <span class="font-overrides-actions">
        ${kind !== "font" ? "" : '<span><i aria-hidden="true">&#xe62c;</i>Обновить текущий стиль</span><span><i aria-hidden="true">&#xe628;</i>Сохранить как новый</span>'}
        <button type="button" data-reset-${kind}-overrides><i aria-hidden="true">&#xe629;</i>Сбросить изменения</button>
      </span>
    </span>
  </span>`;
}

function textStylePicker(id, path) {
  const menuId = `${id}-style-menu`;
  const style = modelAt(path);
  const selected = style.textPreset || "main";
  const changes = fontOverrides(style, selected);
  const options = Object.entries(textStylePresets).map(([key, preset]) => {
    const active = key === selected;
    const overridden = active && changes.length;
    const attributes = `class="text-style-option${active ? " selected" : ""}${overridden ? " overridden" : ""}"`;
    return `<span role="listitem"><button type="button" ${attributes} data-text-preset="${key}" aria-pressed="${active}">
      <span style="font-size:${preset.fontSize}px;font-weight:${preset.fontWeight};font-style:${preset.italic ? "italic" : "normal"}">${preset.title}</span>
      ${overridden ? '<span class="text-style-override-note">Параметры стиля переопределены <i aria-hidden="true">&#xe64b;</i></span>' : ""}
    </button></span>`;
  }).join("");
  return `<span class="text-style-anchor" data-text-style-path="${path}" data-text-style-id="${id}">
    <button class="link text-style-link" type="button" data-text-styles aria-expanded="false" aria-controls="${menuId}">${textStylePresets[selected].title}</button>
    ${overrideNotice(changes, menuId)}
    <span class="text-style-menu" id="${menuId}" role="group" aria-label="Стили текста" hidden>
      <span class="text-style-options" role="list">
        ${options}
        <span class="text-style-option" role="listitem">Свой стиль</span>
      </span>
      <button class="text-style-close" type="button" data-close-text-styles aria-label="Закрыть список стилей"><img src="assets/close.svg" width="12" height="12" alt=""></button>
    </span>
  </span>`;
}

function refreshFontWarning(path) {
  const picker = content.querySelector(`[data-text-style-path="${path}"]`);
  if (picker) picker.outerHTML = textStylePicker(picker.dataset.textStyleId, path);
}

const fieldPresets = { transparent: "Прозрачное", filled: "Залитое" };

function fieldStateTitle(state, title) {
  return state === "active" && ["boolean", "list", "booleanButtons"].includes(widget.type)
    ? "При нажатии" : title;
}

function describeStateOverride(text, state, title) {
  return state === "rest" ? text : text.replace(" - ", ` (${fieldStateTitle(state, title)}) - `);
}

function fieldOverrides(buttonStyle = false) {
  const changes = [];
  const lineNames = { solid: "сплошная", dashed: "пунктирная" };
  const colorText = (color, alpha) => color
    ? color.toUpperCase() + (alpha === 100 ? "" : `, ${alpha / 100}`) : "пусто";
  const pixels = values => values.every(value => value === values[0])
    ? `${values[0]}px` : values.map(value => `${value}px`).join(" / ");
  for (const [state, title] of states) {
    const style = widget.styles[state];
    const base = buttonStyle ? booleanButtonStyle(state, widget.buttonPreset, widget.buttonColor) : fieldGeometry(state, widget.preset);
    const add = text => changes.push(describeStateOverride(text, state, title));
    const radii = style.radiusMode === "corners" ? style.cornerRadii : [style.radius];
    if (radii.some(radius => radius !== base.radius)) add(`Радиус скругления - ${pixels(radii)}`);
    if (!buttonStyle && (style.borderColor !== base.borderColor || (style.borderColor && style.borderAlpha !== base.borderAlpha))) {
      add(`Границы - ${colorText(style.borderColor, style.borderAlpha)}`);
    }
    if (!buttonStyle && (style.background !== base.background || (style.background && style.backgroundAlpha !== base.backgroundAlpha))) {
      add(`Фон - ${colorText(style.background, style.backgroundAlpha)}`);
    }
    if (style.shadow) {
      const { color, alpha, x, y, blur, spread } = style.shadow;
      const hexAlpha = Math.round(alpha * 255 / 100).toString(16).padStart(2, "0").toUpperCase();
      add(`Тень - ${color.toUpperCase()}${hexAlpha}, X:${x}, Y:${y}, Блюр:${blur}, Размах:${spread}`);
    }
    const borders = style.borderColor || buttonStyle
      ? style.borderMode === "sides" ? style.borders : Array(4).fill(style.borderWidth) : [0, 0, 0, 0];
    if (borders.some((width, index) => width !== base.borders[index])) add(`Размер границы - ${pixels(borders)}`);
    if (buttonStyle ? style.borderLine !== base.borderLine : (style.borderColor && style.borderLine) !== (base.borderColor && base.borderLine)) {
      add(`Стиль границы - ${style.borderColor || buttonStyle ? lineNames[style.borderLine] : "пусто"}`);
    }
    if (buttonStyle) {
      const fontBase = { ...presetTypography("main"), underline: base.underline };
      for (const change of fontOverrides(style, "main", fontBase)) add(change);
      if ((style.fontWeight ?? 400) !== fontBase.fontWeight && !style.bold) add(`Насыщенность шрифта - ${style.fontWeight}`);
    }
  }
  return changes;
}

const buttonColorProperties = [
  ["Границы", "borderColor", "borderAlpha"],
  ["Фон", "background", "backgroundAlpha"],
  ["Текст", "color", "colorAlpha"],
];

function resetButtonColorOverrides() {
  for (const [state, style] of Object.entries(widget.styles)) {
    const base = booleanButtonStyle(state, widget.buttonPreset, widget.buttonColor);
    for (const [, key, alphaKey] of buttonColorProperties) {
      style[key] = base[key];
      style[alphaKey] = base[alphaKey];
    }
  }
}

function booleanButtonColorOverrides() {
  const changes = [];
  for (const [label, key, alphaKey] of buttonColorProperties) {
    for (const [state, title] of states) {
      const style = widget.styles[state];
      const base = booleanButtonStyle(state, widget.buttonPreset, widget.buttonColor);
      const color = style[key]?.toUpperCase();
      const alpha = style[alphaKey] ?? 100;
      if (color === base[key]?.toUpperCase() && (!color || alpha === base[alphaKey])) continue;
      const hexAlpha = Math.round(alpha * 255 / 100).toString(16).padStart(2, "0").toUpperCase();
      const value = color ? color + (alpha < 100 || key === "borderColor" ? hexAlpha : "") : "пусто";
      changes.push(describeStateOverride(`${label} - ${value}`, state, title));
    }
  }
  return changes;
}

function booleanButtonFieldOverrides() {
  const changes = fieldOverrides(true);
  const { buttonInner, buttonInset } = widget.size;
  const [top, right, bottom, left] = spacingSides(buttonInner);
  if (top || bottom || left !== buttonInset || right !== buttonInset) {
    const values = top || bottom ? [top, right, bottom, left] : [left, right];
    changes.push(`Внутренние отступы - ${values.map(value => value + "px").join(" ")}`);
  }
  return changes;
}

function fieldPresetPicker() {
  const { color, colorAlpha = 100 } = widget.styles.rest;
  const changes = fieldOverrides();
  const insetChange = inputInsetOverride(true);
  if (insetChange) changes.push(insetChange);
  return `<span class="field-style-with-overrides"><span class="style-picker-shell" data-field-preset="${widget.preset}" style="color:${colorFill(color, colorAlpha)}">
    <button class="style-picker" type="button" data-text-styles aria-expanded="false" aria-controls="field-preset-menu">${fieldPresets[widget.preset]}</button>
    <span class="field-preset-menu" id="field-preset-menu" role="group" aria-label="Стиль поля" hidden>
      ${Object.entries(fieldPresets).map(([id, title]) => `
        <button class="field-preset-option" type="button" data-preset="${id}" aria-pressed="${id === widget.preset}"><span class="field-preset-title">${title}</span>${id === widget.preset && changes.length ? '<span class="text-style-override-note">Стиль изменен <i aria-hidden="true">&#xe64b;</i></span>' : ""}</button>
      `).join("")}
      <button class="text-style-close" type="button" data-close-text-styles aria-label="Закрыть меню стиля"><img src="assets/close.svg" width="12" height="12" alt=""></button>
    </span>
  </span>${overrideNotice(changes, "field-preset", "field")}</span>`;
}

function checkboxPresetDefaults(state, accented) {
  const active = state === "active";
  return {
    borderColor: accented && active ? null : defaultBorderColor(state === "hover" ? "hover" : "rest"),
    borderAlpha: 100,
    background: accented ? (active ? "#F6733C" : "#FFFFFF") : null,
    backgroundAlpha: 100,
    ...(active ? { marker: { color: accented ? "#F6733C" : "#cc3d00" } } : {}),
  };
}

function resetCheckboxPresetOverrides() {
  for (const [state, style] of Object.entries(widget.styles)) {
    Object.assign(style, checkboxPresetDefaults(state, widget.accented));
  }
  if (widget.type === "flagGroup") widget.size.inset = defaultSizeInset();
}

function checkboxOverrides() {
  const changes = [];
  for (const [state, title] of states) {
    const style = widget.styles[state];
    const defaults = checkboxPresetDefaults(state, widget.accented);
    for (const [label, color, alpha, defaultColor] of [
      ["Границы", style.borderColor, style.borderAlpha, defaults.borderColor],
      ["Фон", style.background, style.backgroundAlpha, defaults.background],
      ["Маркер", style.marker?.color, style.marker?.colorAlpha, defaults.marker?.color],
    ]) {
      if (color?.toUpperCase() === defaultColor?.toUpperCase() && (!color || (alpha ?? 100) === 100)) continue;
      const value = color ? color.toUpperCase() + ((alpha ?? 100) === 100 ? "" : `, ${alpha / 100}`) : "пусто";
      const text = `${label} - ${value}`;
      changes.push(label === "Маркер" ? text : describeStateOverride(text, state, title));
    }
  }
  return changes;
}

function checkboxPresetPicker() {
  const changes = checkboxOverrides();
  const option = accented => `<span class="checkbox-preset-icon${accented ? " accented" : ""}" aria-hidden="true"></span>${accented ? "Акцентный" : "Неакцентный"}`;
  return `<span class="field-style-with-overrides checkbox-style-with-overrides"><span class="pattern-picker checkbox-preset-picker">
    <button class="checkbox-preset-trigger" type="button" data-text-styles aria-expanded="false" aria-controls="checkbox-preset-menu">${option(widget.accented)}</button>
    <span class="text-style-menu checkbox-preset-menu" id="checkbox-preset-menu" role="group" aria-label="Стиль флага" hidden>
      <span class="text-style-options">${[false, true].map(accented =>
        `<button class="text-style-option${accented === widget.accented ? " selected" : ""}" type="button" data-accented="${accented}" aria-pressed="${accented === widget.accented}">${option(accented)}</button>`).join("")}</span>
      <button class="text-style-close" type="button" data-close-text-styles aria-label="Закрыть меню стиля"><img src="assets/close.svg" width="12" height="12" alt=""></button>
    </span>
  </span>${overrideNotice(changes, "checkbox-preset", "field")}</span>`;
}

const sizeStepButtons = `
  <button class="step" type="button" data-step="-4" aria-label="Уменьшить высоту"><img src="assets/size-minus.svg" width="13" height="2" alt=""></button>
  <button class="step" type="button" data-step="4" aria-label="Увеличить высоту"><img src="assets/size-plus.svg" width="13" height="13" alt=""></button>
`;
const checkboxSizes = ["s", "m", "l"];
const checkboxHeights = [24, 28, 32];
document.querySelector(".header-size").innerHTML = sizeStepButtons;

function propertyReset(id, title) {
  return `<button class="example-close" type="button" data-remove-property="${id}" aria-label="Убрать «${title}»">&#xe66c;</button>`;
}

function examplePropertyCard(id, title, hint) {
  if (!ui.added.has(id)) return "";
  return `<div class="card example-property">
    <div class="example-property-title"><strong>${title}</strong>${propertyReset(id, title)}</div>
    <div class="example-property-body">${hint}${id !== "description" ? '<img class="example-formula-icon" src="assets/property-formula.svg" width="18" height="18" alt="">' : ""}</div>
  </div>`;
}

function appearanceCard() {
  if (!appearanceParts.some(hasAppearancePart)) return "";
  const remove = part => separateAppearance
    ? `<button class="border-reset appearance-part-remove" type="button" data-remove-appearance-part="${part}" aria-label="Убрать настройку «${views[part]}»"><img src="assets/border-reset.svg" width="9" height="9" alt=""></button>`
    : "";
  const checkboxStyle = ["flag", "flagGroup"].includes(widget.type);
  const buttonStyle = widget.type === "booleanButtons";
  const fontOnly = isSelectionType(widget.type) && !checkboxStyle && !buttonStyle;
  return `<div class="card appearance"${separateAppearance ? ' aria-label="Оформление"' : ' aria-labelledby="appearance-title"'}>
    ${separateAppearance ? "" : `<div class="appearance-heading">
      <h3 id="appearance-title">Оформление</h3>
      <button class="border-reset" type="button" data-remove-appearance aria-label="Убрать оформление"><img src="assets/border-reset.svg" width="9" height="9" alt=""></button>
    </div>`}
    ${hasAppearancePart("field") ? (fontOnly ? "" : row("Стиль", (buttonStyle ? booleanButtonPresetPicker() : checkboxStyle ? checkboxPresetPicker() : fieldPresetPicker()) + remove("field") + arrow("field"))) +
      (buttonStyle ? row("Цвет", `<span class="boolean-button-color-with-overrides"><button class="field-color-trigger" type="button" data-boolean-button-color aria-haspopup="dialog" aria-label="Цвет">${colorSettingSwatch(widget.buttonColor.color, widget.buttonColor.alpha)}</button>${overrideNotice(booleanButtonColorOverrides(), "button-colors", "button-color")}</span>`) : "") +
      row("Шрифт", textStylePicker("font", "styles.rest") + (buttonStyle ? "" : textColorButton("styles.rest")) + (fontOnly ? remove("field") + arrow("field") : "")) : ""}
    ${hasAppearancePart("size") ? row("Размер", `<div class="size-steps">${sizeStepButtons}${overrideNotice(sizeOverrides(), "size", "size")}</div>` + remove("size") + arrow("size")) : ""}
    ${hasAppearancePart("label") ? row("Метка", textStylePicker("label", "label") + textColorButton("label") + remove("label") + arrow("label")) : ""}
  </div>`;
}

function booleanButtonPresetPicker() {
  const options = booleanButtonPresets.map(([id, title]) =>
    `<button class="text-style-option${id === widget.buttonPreset ? " selected" : ""}" type="button" data-boolean-button-preset="${id}" aria-label="${title}" aria-pressed="${id === widget.buttonPreset}"><span data-button-look="${id}">Кнопка</span></button>`);
  const rowIndex = Math.floor(booleanButtonPresets.findIndex(([id]) => id === widget.buttonPreset) / 2);
  const title = ["Круглая", "Скругленная", "Квадратная", "Ссылка"][rowIndex];
  const { color, alpha } = widget.buttonColor;
  const accent = colorFill(color, alpha);
  const hoverAccent = color.toLowerCase() === "#529edc"
    ? colorFill("#0065b8", alpha) : `color-mix(in srgb, ${accent} 80%, black)`;
  return `<span class="field-style-with-overrides boolean-button-style-with-overrides"><span class="pattern-picker" style="--button-look-color:${accent};--button-look-hover:${hoverAccent};--button-look-filled-text:${filledButtonTextColor(color)}">
    <button class="boolean-button-style-trigger" type="button" data-button-look="${widget.buttonPreset}" data-text-styles aria-expanded="false" aria-controls="boolean-button-preset-menu">${title}</button>
    <span class="text-style-menu boolean-button-preset-menu" id="boolean-button-preset-menu" role="group" aria-label="Стиль кнопок" hidden>
      <span class="boolean-button-preset-heading">Кнопка</span>
      <span class="boolean-button-preset-grid">${options.slice(0, 6).join("")}</span>
      <span class="boolean-button-preset-heading">Ссылка</span>
      <span class="boolean-button-preset-grid">${options.slice(6).join("")}</span>
      <button class="text-style-close" type="button" data-close-text-styles aria-label="Закрыть меню">${inlineIcon("close", 12, 12)}</button>
    </span>
  </span>${overrideNotice(booleanButtonFieldOverrides(), "button-style", "field")}</span>`;
}

function numericLimitRows() {
  const options = numericLimitOptions[widget.type] ?? [];
  return options.filter(([id]) => id !== "required" && id !== "validation" && ui.added.has(id))
    .map(([id, title]) => {
      const sample = id === "integer" ? '<span class="example-number">5</span><span>знаков</span>'
        : id === "fraction" ? '<span class="example-number">2</span><span>знака</span>' : "";
      return `<div class="row">${title}${sample}${propertyReset(id, title)}</div>`;
    }).join("");
}

const dateFormats = ["ДД.ММ.ГГГГ", "ДД.ММ.ГГ", "ДД.ММ", "ММ.ГГГГ", "ГГГГ"];

const dateTimeFormats = dateFormats.slice(0, 3).map(format => format + " ЧЧ:ММ");

const periodFormats = dateFormats.filter(format => format !== "ДД.ММ").map(format => format + "-" + format);
const periodSeparator = " - ";

function periodEndpoints(value) {
  return value.split(/\s*-\s*/, 2);
}

function dateSettings() {
  const hasTime = widget.type === "datetime";
  const isPeriod = widget.type === "period";
  const isTime = widget.type === "time";
  const formats = isTime ? ["ЧЧ:мм", "ЧЧ:мм:сс"] : isPeriod ? periodFormats : hasTime ? dateTimeFormats : dateFormats;
  const endpointFormat = widget.dateFormat.split("-")[0];
  const endpoints = periodEndpoints(dateDefaultValue());
  const formatRow = `<div class="row date-settings-row${isPeriod ? " period-format-row" : hasTime ? " date-time-row" : ""}"><span class="row-label">Формат</span>
    <span class="pattern-picker">
      <button class="link text-style-link date-format-trigger" type="button" data-text-styles aria-controls="date-format-menu" aria-expanded="false">${widget.dateFormat}</button>
      <span class="text-style-menu position-menu date-format-menu${widget.type === "date" ? " date-only-format-menu" : ""}" id="date-format-menu" role="group" aria-label="Формат даты" hidden>
        <span class="text-style-options">${formats.map(format => `<button class="text-style-option${format === widget.dateFormat ? " selected" : ""}" type="button" data-date-format="${format}" aria-pressed="${format === widget.dateFormat}">${format}</button>`).join("")}</span>
        <button class="text-style-close" type="button" data-close-text-styles aria-label="Закрыть меню формата">${inlineIcon("close", 12, 12)}</button>
      </span>
    </span>${isTime ? propertyReset("timeFormat", "Формат") : ""}</div>`;
  return `${!isTime || ui.added.has("timeFormat") ? formatRow : ""}
    <div class="row date-settings-row${hasTime ? " date-time-row" : ""}"><label class="row-label" for="date-default">По умолчанию</label>
      ${isPeriod ? [0, 1].map(index => `<input class="date-default" id="${index ? "date-default-end" : "date-default"}" type="text" data-period-endpoint="${index}" aria-label="${index ? "Конец" : "Начало"} периода по умолчанию" autocomplete="off" inputmode="numeric" placeholder="${datePlaceholder(endpointFormat)}" value="${escapeHtml(endpoints[index] ?? "")}">`).join('<span aria-hidden="true">-</span>') :
        `<input class="date-default" id="date-default" type="text" data-model="defaultValue" autocomplete="off" inputmode="numeric" placeholder="${datePlaceholder()}" value="${escapeHtml(dateDefaultValue())}">`}
      ${isTime ? "" : '<span class="date-calendar" aria-hidden="true">&#xe6c4;</span>'}
    </div>`;
}

function setDateFormat(format) {
  widget.dateFormat = format;
  setPreviewValue(previewDateInput
    ? formatDateValue(previewDateInput.value, previewDateInput.format, format)
    : dateDefaultValue());
}

function dateDefaultValue() {
  const { defaultValue, dateValueFormat, dateFormat } = widget;
  return formatDateValue(defaultValue, dateValueFormat, dateFormat);
}

function dateFormatParts(format) {
  return Array.from(format.matchAll(/([. :\-]?)([ДМГЧмс]+)/g), ([, separator, token]) => ({
    token, separator: separator === "-" ? periodSeparator : separator, key: token === "сс" ? "seconds" : separator === ":" ? "minutes" : token[0],
  }));
}

function formatDateValue(value, sourceFormat, targetFormat) {
  if (!value || sourceFormat === targetFormat) return value;
  if (sourceFormat.includes("-") && targetFormat.includes("-")) {
    const source = sourceFormat.split("-");
    const target = targetFormat.split("-");
    return periodEndpoints(value).map((endpoint, index) => formatDateValue(endpoint, source[index], target[index])).join(periodSeparator);
  }
  const values = value.split(/[. :]/);
  const parts = new Map(dateFormatParts(sourceFormat).map(({ key }, index) => [key, values[index]]));
  const formatted = [];
  for (const { token: part, separator, key } of dateFormatParts(targetFormat)) {
    const digits = parts.get(key) ?? (key === "seconds" ? "35" : "");
    if (!digits) break;
    if (part === "ГГГГ" && digits.length === 2) formatted.push("20" + digits);
    else formatted.push(part === "ГГ" && digits.length === 4 ? digits.slice(-2) : digits);
    const complete = formatted.at(-1).length === part.length;
    formatted[formatted.length - 1] = separator + formatted.at(-1);
    if (!complete) break;
  }
  return formatted.join("");
}

function applyDateMask(input, format) {
  const original = input.value;
  const caret = input.selectionStart ?? original.length;
  const digitsBeforeCaret = original.slice(0, caret).replace(/\D/g, "").length;
  const digits = original.replace(/\D/g, "");
  let offset = 0;
  const groups = dateFormatParts(format).map(({ token, separator }) => {
    const group = digits.slice(offset, offset + token.length);
    offset += token.length;
    return group ? separator + group : "";
  });
  const masked = groups.join("");
  if (original === masked) return;

  input.value = masked;
  let position = 0;
  let remaining = digitsBeforeCaret;
  while (position < masked.length && remaining > 0) {
    if (/\d/.test(masked[position])) remaining--;
    position++;
  }
  input.setSelectionRange(position, position);
}

function deleteThroughDateSeparator(event) {
  if (!widget.dateFormat && widget.type !== "phone") return;
  const input = event.target;
  const start = input.selectionStart;
  if (start === null || start !== input.selectionEnd) return;
  const before = input.value.slice(0, start).match(/[. :()\-]+$/)?.[0].length ?? 0;
  const after = input.value.slice(start).match(/^[. :()\-]+/)?.[0].length ?? 0;
  if (event.inputType === "deleteContentBackward" && before) {
    input.setSelectionRange(Math.max(0, start - before - 1), start + after);
  } else if (event.inputType === "deleteContentForward" && after) {
    input.setSelectionRange(start - before, start + after + 1);
  }
}

function datePlaceholder(format = widget.dateFormat) {
  return dateFormatParts(format).map(({ token, separator }) => separator.replaceAll(" ", " ") + " ".repeat(token.length + 1)).join("");
}

const maskTokens = {
  d: /[0-9]/,
  L: /\p{L}/u,
  l: /\p{L}/u,
  x: /[0-9\p{L}]/u,
};

function formatMaskedText(value, pattern) {
  if (!pattern || !value) return value;
  const characters = Array.from(value);
  let index = 0;
  let text = "";
  let literals = "";
  for (const token of pattern) {
    if (!Object.hasOwn(maskTokens, token)) {
      if (characters[index] === token) index++;
      literals += token;
      continue;
    }
    const accepts = maskTokens[token];
    while (index < characters.length && !accepts.test(characters[index])) index++;
    if (index === characters.length) break;
    let character = characters[index++];
    if (token === "L") character = Array.from(character.toUpperCase())[0];
    if (token === "l") character = Array.from(character.toLowerCase())[0];
    text += literals + character;
    literals = "";
  }
  return text;
}

function applyTextMask(input) {
  const original = input.value;
  const masked = formatMaskedText(original, widget.maskPattern);
  if (original === masked) return;
  const caret = formatMaskedText(original.slice(0, input.selectionStart ?? original.length), widget.maskPattern).length;
  input.value = masked;
  input.setSelectionRange(caret, caret);
}

function formatPhoneNumber(value) {
  let digits = value.replace(/\D/g, "");
  if (/^\s*\+7/.test(value) || (digits.length === 11 && /^[78]/.test(digits))) digits = digits.slice(1);
  const number = formatMaskedText(digits, "(ddd) ddd-dd-dd");
  return number ? "+7 " + number : "";
}

function applyPhoneMask(input) {
  const original = input.value;
  const masked = formatPhoneNumber(original);
  if (masked === original) return;
  const caret = input.selectionStart ?? original.length;
  const position = caret === original.length ? masked.length : formatPhoneNumber(original.slice(0, caret)).length;
  input.value = masked;
  input.setSelectionRange(position, position);
}

const inputWidthContext = document.createElement("canvas").getContext("2d");

function sampleInputWidth(sample, input, frame) {
  const style = getComputedStyle(input);
  const border = getComputedStyle(frame);
  inputWidthContext.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(" ");
  const letterSpacing = parseFloat(style.letterSpacing) || 0;
  const framePadding = input === frame ? [] : [border.paddingLeft, border.paddingRight];
  const extras = [style.paddingLeft, style.paddingRight, border.borderLeftWidth, border.borderRightWidth, ...framePadding]
    .reduce((width, part) => width + (parseFloat(part) || 0), 0);
  const width = inputWidthContext.measureText(sample).width + letterSpacing * sample.length + extras;
  return Math.ceil(width + 1) + "px";
}

function updateSampleInputWidths() {
  if (widget.type !== "phone" && widget.type !== "ip") return;
  const sample = widgetTypes[widget.type].maximum.defaultValue;
  previewInputWrap.style.setProperty("--sample-input-width", sampleInputWidth(sample, previewText, previewInputWrap));
  const ipDefault = content.querySelector(".ip-default");
  if (ipDefault) ipDefault.style.width = sampleInputWidth(sample, ipDefault, ipDefault);
}

document.fonts.ready.then(updateSampleInputWidths);
document.fonts.addEventListener("loadingdone", updateSampleInputWidths);

function phonePicker(key, value, title, options) {
  const id = "phone-" + key + "-menu";
  return `<span class="pattern-picker">
    <button class="link text-style-link phone-menu-trigger" type="button" data-text-styles aria-expanded="false" aria-controls="${id}" aria-label="${title}, ${value}">${value}</button>
    <span class="text-style-menu position-menu phone-menu phone-menu-${key}" id="${id}" role="group" aria-label="${title}" hidden>
      <span class="text-style-options">
      ${options.map(([id, label]) => `<button type="button" class="text-style-option${widget.phone[key] === id ? " selected" : ""}" data-phone-setting="${key}" data-phone-option="${id}" aria-pressed="${widget.phone[key] === id}">${label}</button>`).join("")}
      </span>
      <button class="text-style-close" type="button" data-close-text-styles aria-label="Закрыть меню"><img src="assets/close.svg" width="12" height="12" alt=""></button>
    </span>
  </span>`;
}

function phoneSettings() {
  const { mode, flag } = widget.phone;
  const modes = [["free", "Произвольный"], ["mobile", "Мобильный"]];
  const positions = [["hidden", "Скрыт"], ["left", "Слева"], ["right", "Справа"]];
  return `<div class="row phone-settings-row"><span class="row-label phone-main-label">Телефон</span>
    ${phonePicker("mode", modes.find(([id]) => id === mode)[1], "Тип номера", modes)}
    ${propertyReset("phoneFormat", "Формат")}
    </div>
    <div class="row phone-settings-row"><span class="row-label phone-main-label">Код страны</span>
      <span class="pattern-picker">
        <button class="link text-style-link phone-menu-trigger" type="button" data-text-styles aria-expanded="false" aria-controls="phone-country-menu" aria-label="Код страны, +7">+7</button>
        <span class="text-style-menu phone-menu-country" id="phone-country-menu" role="group" aria-label="Коды стран" hidden>
          <span class="phone-country-image"><img src="assets/phone-country-menu.png" width="395" height="510" alt="Список стран и телефонных кодов"></span>
          <button class="add-menu-close phone-country-close" type="button" data-close-text-styles aria-label="Закрыть меню"></button>
        </span>
      </span>
      ${mode === "mobile" ? `<span class="row-label">флаг</span>
      ${phonePicker("flag", positions.find(([id]) => id === flag)[1].toLowerCase(), "Положение флага", positions)}` : ""}
    </div>`;
}

function ipDefaultField() {
  return `<div class="row date-settings-row"><label class="row-label" for="ip-default">По умолчанию</label>
    <input class="ip-default" id="ip-default" data-model="defaultValue" type="text" inputmode="decimal" autocomplete="off"
      placeholder="${widgetTypes.ip.placeholder}" value="${escapeHtml(widget.defaultValue)}">
  </div>`;
}

function formatIpInput(value) {
  return value.replace(/[^0-9.]/g, "").replace(/^\.+/, "").replace(/\.{2,}/g, ".")
    .split(".", 4).map(part => part.slice(0, 3)).join(".");
}

function applyIpMask(input) {
  const original = input.value;
  const formatted = formatIpInput(original);
  if (formatted === original) return;
  const caret = formatIpInput(original.slice(0, input.selectionStart ?? original.length)).length;
  input.value = formatted;
  input.setSelectionRange(caret, caret);
}

const fullNameLabels = ["Фамилия", "Имя", "Отчество"];

function fullNameDefaults() {
  return `<div class="full-name-defaults" role="group" aria-label="ФИО по умолчанию">
    ${fullNameLabels.map((label, index) => textInput("nameParts." + index, label, label)).join("")}
  </div>`;
}

const booleanValues = { "": "Не выбрано", yes: "Да", no: "Нет" };

function booleanValue(value) {
  const icon = value === "yes" ? '<span class="boolean-yes" aria-hidden="true">&#xe616;</span>'
    : value === "no" ? '<span class="boolean-no" aria-hidden="true"></span>' : "";
  return icon + `<span class="boolean-value-text">${booleanValues[value]}</span>`;
}

function booleanDefaultPicker() {
  const isFlag = widget.type === "flag";
  const values = isFlag ? { "": "Не выбрано", yes: "Выбрано" } : booleanValues;
  const textOnly = isFlag || widget.type === "booleanButtons";
  const renderValue = value => textOnly ? `<span class="boolean-value-text">${values[value]}</span>` : booleanValue(value);
  return `<div class="row date-settings-row"><span class="row-label">По умолчанию</span>
    <span class="pattern-picker">
      <button class="link text-style-link boolean-value boolean-trigger" type="button" data-text-styles aria-controls="boolean-default-menu" aria-expanded="false">${renderValue(widget.defaultValue)}</button>
      <span class="text-style-menu position-menu boolean-default-menu${isFlag ? " flag-default-menu" : ""}" id="boolean-default-menu" role="group" aria-label="Значение по умолчанию" hidden>
        <span class="text-style-options">${Object.keys(values).map(value => `<button class="text-style-option boolean-value${widget.defaultValue === value ? " selected" : ""}" type="button" data-boolean-default="${value}" aria-pressed="${widget.defaultValue === value}">${isFlag ? renderValue(value) : booleanValue(value)}</button>`).join("")}</span>
        <button class="text-style-close" type="button" data-close-text-styles aria-label="Закрыть меню">${inlineIcon("close", 12, 12)}</button>
      </span>
    </span>
  </div>`;
}

function listOptionIndices() {
  const indices = widget.listOptions.map((_, index) => index);
  return widget.listSorted ? indices.sort((a, b) => widget.listOptions[a].localeCompare(widget.listOptions[b], "ru")) : indices;
}

function listOptionsCard() {
  return `<div class="card list-options-card">
    <div class="row"><strong>Варианты</strong><button class="step" type="button" data-list-add aria-label="Добавить вариант"><img src="assets/list-add.svg" width="14" height="14" alt=""></button>
      ${widget.type === "list" && widget.listOptions.length > 1 ? `<button class="list-sort" type="button" data-list-sort aria-label="Сортировать варианты" aria-pressed="${widget.listSorted}"><img src="assets/list-sort.svg" width="15" height="16" alt=""></button>` : ""}</div>
    ${listOptionIndices().map(listOptionRow).join("")}
    ${listEdit?.index === widget.listOptions.length ? listOptionRow(listEdit.index) : ""}
  </div>`;
}

function allowsMultipleListOptions() {
  return widget.type === "flagGroup" || ui.added.has("listMultiple");
}

function listOptionRow(index) {
  const value = widget.listOptions[index];
  const editing = listEdit?.index === index;
  const label = "Вариант " + (index + 1);
  return `<div class="list-option-line${editing ? " is-editing" : ""}">
    <button class="list-option-toggle" type="button" role="${allowsMultipleListOptions() ? "checkbox" : "radio"}"
      data-list-default="${index}" aria-label="Выбирать по умолчанию: ${escapeHtml(value || label)}"
      aria-checked="${widget.listDefaults.includes(index)}" ${value === undefined ? "disabled" : ""}></button>
    ${editing ? `<input class="list-option-editor" data-list-draft aria-label="${label}" placeholder="Введите вариант" value="${escapeHtml(listEdit.value)}">
      <button class="list-edit-save" type="button" data-list-finish="save" aria-label="Сохранить вариант"><img src="assets/save.svg" width="14" height="11" alt=""></button>
      <button class="list-edit-cancel" type="button" data-list-finish="cancel" aria-label="Отменить редактирование"><img src="assets/close.svg" width="12" height="12" alt=""></button>` :
      `<button class="list-option-title" type="button" data-list-edit="${index}">${escapeHtml(value || label)}</button>
      <div class="list-option-actions">
        <button class="list-option-delete" type="button" data-list-delete="${index}" aria-label="Удалить вариант">&#xe65c;</button>
        <div class="list-option-menu-anchor">
          <button class="list-option-grip" type="button" data-list-menu aria-label="Действия с вариантом" aria-expanded="false" aria-controls="list-option-menu-${index}">&#xe9d9;</button>
          <div class="list-option-menu" id="list-option-menu-${index}" hidden>
            <button class="text-style-close" type="button" data-list-menu-close aria-label="Закрыть меню"><img src="assets/close.svg" width="12" height="12" alt=""></button>
            <button type="button" data-list-delete="${index}"><span class="list-option-delete" aria-hidden="true">&#xe65c;</span>Удалить</button>
            <button type="button" data-list-duplicate="${index}"><span aria-hidden="true">&#xe669;</span>Дублировать</button>
            ${isOptionGroup(widget.type) && widget.listOptions.length >= 2 ? '<button type="button" disabled><span aria-hidden="true">&#xe9e3;</span>Создать вложенность</button>' : ""}
          </div>
        </div>
      </div>`}
  </div>`;
}

function finishListEdit(save) {
  const { index, value } = listEdit;
  if (save && value.trim()) widget.listOptions[index] = value.trim();
  listEdit = null;
  showSettings(widget.listOptions[index] === undefined ? "[data-list-add]" : `[data-list-edit="${index}"]`);
  updatePreview();
}

function updateListPreview(required) {
  const selected = widget.listDefaults;
  const text = listOptionIndices().filter(index => selected.includes(index)).map(index => widget.listOptions[index]).filter(Boolean).join(", ");
  const summary = previewList.querySelector(".list-preview-value");
  summary.textContent = text || (canShowHint() && ui.added.has("hint") && widget.placeholder) || (widget.label.placement === "none" && widget.label.text) || widgetTypes.list.placeholder;
  previewList.classList.toggle("list-required", required);
}

function updateFlagGroupPreview(required) {
  const options = previewFlagGroup.querySelector(".preview-flag-options");
  const radio = widget.type === "radioGroup";
  const markup = widget.listOptions.map((value, index) => `<label class="preview-flag">
    <input ${radio ? 'type="radio" name="preview-radio-option"' : 'type="checkbox"'} ${widget.listDefaults.includes(index) ? "checked" : ""}>
    <span class="preview-flag-text">${escapeHtml(value)}</span>
  </label>`).join("");
  if (markup !== previewFlagGroupMarkup) {
    options.innerHTML = markup;
    previewFlagGroupMarkup = markup;
  }
  previewFlagGroup.classList.toggle("flag-horizontal", ui.added.has("flagHorizontal"));
  previewFlagGroup.classList.toggle("flag-group-required", required);
  previewFlagGroup.setAttribute("role", radio ? "radiogroup" : "group");
  previewFlagGroup.setAttribute("aria-label", widget.label.text || widgetTypes[widget.type].title);
  previewFlagGroup.querySelector(".preview-flag-info").hidden = !ui.added.has("description");
}

function mainView() {
  const numericRows = numericLimitRows();
  return `<div class="card metadata">
    ${metadataTextRow("label")}
    ${widget.type === "mask" ? `<div class="mask-settings">
      ${metadataTextRow("mask")}
      <p class="mask-help">d — цифра,<br>L — прописная буква,<br>l — строчная буква,<br>x — буква или цифра.</p>
    </div>` : ""}
    ${widget.phone && ui.added.has("phoneFormat") ? phoneSettings() : ""}
    ${widget.listOptions ? "" : ["boolean", "booleanButtons", "flag"].includes(widget.type) ? booleanDefaultPicker() : widget.nameParts ? fullNameDefaults() : widget.dateFormat ? dateSettings() : widget.type === "ip" ? ipDefaultField() : metadataTextRow("defaultValue")}
    ${ui.added.has("variable") ? `<div class="metadata-text-row">
      <button class="name-row" type="button" data-toggle-name aria-pressed="${Boolean(widget.name)}">
        <span>${widget.name || "Переменная"}</span>
        ${widget.name ? '<span class="name-caption">переменная</span>' : ""}
        <span class="name-icon" aria-hidden="true">&#xea90;</span>
      </button>
      <button class="border-reset metadata-text-reset" type="button" data-remove-variable aria-label="Убрать переменную"><img src="assets/border-reset.svg" width="9" height="9" alt=""></button>
    </div>` : ""}
    ${canShowHint() && ui.added.has("hint") ? metadataTextRow("hint") : ""}
    ${ui.added.has("flagText") ? metadataTextRow("flagText") : ""}
  </div>
  ${widget.listOptions ? listOptionsCard() : ""}
  ${(numericRows || ["listMultiple", "listSearch", "listVisible", "required", "employeePosition", "multiline", "length", "pattern", "fullNameTwoRows", "flagHorizontal"].some(id => ui.added.has(id))) ? `<div class="card added-options">
    ${ui.added.has("required") ? `<div class="row">Заполнять обязательно${propertyReset("required", "Заполнять обязательно")}</div>` : ""}
    ${ui.added.has("employeePosition") ? `<div class="row">С учетом должности${propertyReset("employeePosition", "С учетом должности")}</div>` : ""}
    ${ui.added.has("fullNameTwoRows") ? `<div class="row">Выводить в 2 строки${propertyReset("fullNameTwoRows", "В 2 строки")}</div>` : ""}
    ${ui.added.has("listMultiple") ? `<div class="row">Множественный выбор${propertyReset("listMultiple", "Множественный выбор")}</div>` : ""}
    ${ui.added.has("flagHorizontal") ? `<div class="row">Горизонтальная ориентация${propertyReset("flagHorizontal", "Горизонтальная ориентация")}</div>` : ""}
    ${ui.added.has("listSearch") ? `<div class="row">Поиск по вариантам${propertyReset("listSearch", "Поиск по вариантам")}</div>` : ""}
    ${ui.added.has("listVisible") ? `<div class="row">Выводимые сразу варианты${numberInput("listVisibleCount", "Выводимые сразу варианты", 1, 99)}${propertyReset("listVisible", "Выводимые варианты")}</div><p class="mask-help">Остальные будут доступны по клику на кнопку разворота</p>` : ""}
    ${numericRows}
    ${ui.added.has("multiline") ? `<div class="row">Многострочное <span>от</span><span class="example-number">1</span><span>до</span><span class="example-number example-hint">auto</span><span>строк</span>${propertyReset("multiline", "Многострочное")}</div>` : ""}
    ${ui.added.has("length") ? `<div class="row">Количество символов <span>до</span><span class="example-number">${widget.limitLength}</span>${propertyReset("length", "Количество символов")}</div>` : ""}
    ${ui.added.has("pattern") ? `<div class="row">
      <span class="pattern-picker">
        <button class="pattern-trigger" type="button" data-text-styles aria-controls="pattern-menu" aria-expanded="false">Регулярное выражение</button>
        <span class="text-style-menu position-menu pattern-menu" id="pattern-menu" role="group" aria-label="Вводимые символы" hidden>
          <span class="text-style-options">
            <span class="text-style-option" aria-disabled="true">Только буквы</span>
            <span class="text-style-option" aria-disabled="true">Без спецсимволов</span>
            <span class="text-style-option selected" aria-disabled="true" aria-current="true">Регулярное выражение</span>
          </span>
          <button class="text-style-close" type="button" data-close-text-styles aria-label="Закрыть меню"><img src="assets/close.svg" width="12" height="12" alt=""></button>
        </span>
      </span>${propertyReset("pattern", "Вводимые символы")}</div><div class="example-pattern example-hint">${escapeHtml(widget.limitPattern)}</div>` : ""}
  </div>` : ""}
  ${examplePropertyCard("description", "Описание", "Введите текст, который будет виден в окне подсказки")}
  ${examplePropertyCard("visibility", "Видимость", "Если формула вернет true, то поле появится")}
  ${examplePropertyCard("validation", "Валидация", "Проверка заполнения данных поможет исключить ошибки")}
  ${appearanceCard()}
  ${footerCommands()}`;
}

function commandContent(option, labeled) {
  return footerIcon(option) + (labeled ? `<span>${option[1]}</span>` : "");
}

function footerCommands() {
  const options = availableFooterOptions();
  if (!options.length) return "";
  const overflow = options.length > 5 || (hasCompactLabelMenu() && options.length === 5);
  const labeled = options.length <= 3;
  const commands = (overflow ? options.slice(0, 4) : options).map(option => {
    let [id, title] = option;
    let chip = option;
    if (id === "limits") {
      const remaining = remainingLimitOptions();
      if (remaining.length !== 1) return footerPopup(option, limitsMenuItems(), "Закрыть меню ограничений", labeled);
      [id, title] = remaining[0];
      chip = ["limits", title, option[2], option[3]];
    }
    if (id === "appearance" && separateAppearance) return appearanceCommand(option, labeled);
    return `<button class="command" type="button" data-add="${id}" title="${title}" aria-label="${title}">${commandContent(chip, labeled)}</button>`;
  }).join("");
  return `<div class="commands${labeled ? " commands-labeled" : ""}">
    ${commands}
    ${overflow ? `<div class="add-menu-anchor">
      <button class="command" type="button" data-menu-toggle aria-label="Добавить" aria-expanded="${Boolean(ui.menu)}"${ui.menu ? ' aria-controls="add-menu"' : ""}>${footerIcon(["more", "", 18, 5])}</button>
      ${ui.menu ? footerMenu() : ""}
    </div>` : ""}
  </div>`;
}

function radiusEditor(path, style) {
  const separate = style.radiusMode === "corners";
  const corners = [
    [0, "верхний левый", "top-left"],
    [1, "верхний правый", "top-right"],
    [3, "нижний левый", "bottom-left"],
    [2, "нижний правый", "bottom-right"],
  ];
  const editor = separate
    ? `<span class="radius-corners">${corners.map(([index, name, position]) =>
      `<label class="radius-corner" data-corner="${position}">${numberInput(path + ".cornerRadii." + index, "Радиус: " + name + " угол", 0, 999)}</label>`).join("")}</span>`
    : `<span class="radius-editor"><span class="geometry-icon" aria-hidden="true">&#xe95f;</span>${numberInput(path + ".radius", "Радиус скругления", 0, 999)}</span>`;
  return `<div class="row radius-row">
    <span class="row-label">Скругления</span>${editor}
    <button class="corners-icon" type="button" data-radius-mode aria-pressed="${separate}"
      aria-label="${separate ? "Все углы" : "По углам"}" title="${separate ? "Все углы" : "По углам"}"><img src="assets/radius-corners.svg" width="15" height="15" alt=""></button>
  </div>`;
}

function colorFill(color, alpha) {
  if (!color) return "transparent";
  return alpha === 100 ? color : `color-mix(in srgb, ${color} ${alpha}%, transparent)`;
}

function colorSettingSwatch(color, alpha) {
  if (!color) return '<img class="color-swatch" src="assets/border-no-color.svg" width="24" height="24" alt="">';
  if (alpha === 100) return swatch(color, "color-swatch");
  return `<span class="swatch color-swatch translucent-color" style="--opaque-color:${color};--translucent-color:${colorFill(color, alpha)}" aria-hidden="true"></span>`;
}

function textColorButton(path) {
  const { color, colorAlpha = 100 } = modelAt(path);
  const label = path.endsWith(".calendar") ? "Цвет календаря" : path.endsWith(".icon") ? "Цвет иконки"
    : path.endsWith(".marker") ? "Цвет маркера" : path === "label" ? "Цвет метки" : "Цвет текста";
  return `<button class="field-color-trigger" type="button" data-text-color="${path}"
    aria-haspopup="dialog" aria-label="${label}" title="${color.toUpperCase()}">${colorSettingSwatch(color, colorAlpha)}</button>`;
}

function fieldColorButton(action, name, color, opacity) {
  const label = color ? color.toUpperCase() + (opacity < 100 ? `, ${opacity / 100}` : "") : "";
  return `<button class="field-color-trigger" type="button" data-${action}
    aria-haspopup="dialog" aria-label="${name}: ${label || "Без цвета"}"
    title="${label || "Без цвета"}"${color ? ` style="--field-color-value:${color}"` : ""}>
    ${colorSettingSwatch(color, opacity)}${color ? `<span class="field-color-code">${label}</span>` : ""}
  </button>`;
}

function backgroundEditor(style) {
  return fieldColorButton("background-color", "Фон поля", style.background, style.backgroundAlpha) +
    (style.background ? '<button class="border-reset field-color-reset" type="button" data-background-reset aria-label="Убрать фон"><img src="assets/border-reset.svg" width="9" height="9" alt=""></button>' : "");
}

function shadowEditor(shadow) {
  const trigger = fieldColorButton("open-shadow", "Тень", shadow?.color, shadow?.alpha);
  const clear = shadow ? '<button class="border-reset field-color-reset" type="button" data-shadow-action="remove" aria-label="Убрать тень"><img src="assets/border-reset.svg" width="9" height="9" alt=""></button>' : "";
  const popup = shadowDraft ? shadowPopup() : "";
  return `<div class="shadow-setting">${row("Тень", trigger + clear)}${popup}</div>`;
}

function shadowPopup() {
  return `<section class="shadow-popup" role="dialog" aria-label="Тень">
    <header class="shadow-heading">
      <strong>Тень</strong>
      <button class="shadow-reset" type="button" data-shadow-action="reset" aria-label="Сбросить изменения тени">&#xe629;</button>
      <button class="shadow-apply" type="button" data-shadow-action="apply" aria-label="Применить тень"><img src="assets/save.svg" width="14" height="11" alt=""></button>
      <button type="button" data-shadow-action="cancel" aria-label="Отменить настройку тени"><img src="assets/close.svg" width="12" height="12" alt=""></button>
    </header>
    <div class="shadow-controls">
      ${row("Цвет", fieldColorButton("shadow-color", "Цвет тени", shadowDraft.color, shadowDraft.alpha))}
      ${shadowParameters.map(([key, label, min]) => `<div class="row shadow-parameter">
        <span class="row-label">${label}</span>
        <input type="range" data-shadow-param="${key}" min="${min}" max="10" value="${shadowDraft[key]}" aria-label="${label}: ползунок">
        <input type="number" data-shadow-param="${key}" min="${min}" max="10" value="${shadowDraft[key]}" aria-label="${label}: значение">
      </div>`).join("")}
    </div>
  </section>`;
}

function borderEditor(path, style) {
  const separate = style.borderMode === "sides";
  const options = [["solid", "Сплошная"], ["dashed", "Пунктирная"]];
  const color = style.borderColor;
  return `<div class="row border-row">
    <span class="row-label">Границы</span>
    <button class="field-color-trigger" type="button" data-border-color aria-haspopup="dialog"
      aria-label="${color ? "Цвет границ" : "Без цвета"}" title="${color || "Без цвета"}">${colorSettingSwatch(color, style.borderAlpha)}</button>
    ${color ? `<span class="border-line-control">
      <button class="border-line-button" type="button" data-text-styles aria-label="Тип линии" aria-controls="border-line-menu" aria-expanded="false"><span class="border-line ${style.borderLine}"></span></button>
      <span class="border-line-menu" id="border-line-menu" role="group" aria-label="Тип линии" hidden>
        ${options.map(([id, title]) => `<button type="button" data-border-line="${id}" aria-label="${title}" aria-pressed="${style.borderLine === id}"><span class="border-line ${id}"></span></button>`).join("")}
      </span>
    </span>
    ${separate ? sideInputs(path + ".borders", "Толщина границы", 12) : numberInput(path + ".borderWidth", "Толщина границы", 0, 12)}
    <button class="border-reset" type="button" data-border-reset aria-label="Убрать границы"><img src="assets/border-reset.svg" width="9" height="9" alt=""></button>
    <button class="border-mode" type="button" data-border-mode aria-pressed="${separate}" aria-label="${separate ? "Все стороны" : "По сторонам"}">&#xebce;</button>` : ""}
  </div>`;
}

function calendarControls(path, title = "Календарь") {
  return `<div class="card calendar-card"><div class="row">
    <strong>${title}</strong>
    ${textColorButton(path)}
    ${numberInput(path + ".size", `Размер: ${title}`, 8, 72)}
    <span class="row-label calendar-gap-label">Отступ</span>
    ${numberInput(path + ".gap", `Отступ: ${title}`, 0, 60)}
  </div></div>`;
}

function fieldView() {
  const path = "styles." + ui.state;
  const style = widget.styles[ui.state];
  const selection = isSelectionType(widget.type);
  const tabs = states.map(([state, name]) => {
    const title = fieldStateTitle(state, name);
    return `<button type="button" data-state="${state}" aria-pressed="${ui.state === state}">${title}</button>`;
  }).join("");
  if (widget.type === "booleanButtons") {
    return `<div class="tabs" role="group" aria-label="Состояние поля">${tabs}</div>
      <div class="card field-geometry">${radiusEditor(path, style)}${borderEditor(path, style)}</div>
      <div class="card field-effects">${row("Фон", backgroundEditor(style))}${shadowEditor(style.shadow)}</div>
      ${fontControls(path)}
      <div class="card size-spacing">
        <strong class="size-card-heading">Отступы</strong>
        ${row("Между", spacingControl("size.buttonGap", "Отступ между кнопками", 40))}
        ${spacingEditor("buttonInner", "Внутренние", "Внутренний отступ кнопок", 40)}
      </div>`;
  }
  const markerCard = path => `<div class="card"><div class="row"><strong>Маркер</strong>${textColorButton(path + ".marker")}</div></div>`;
  if (widget.type === "flag" || widget.type === "flagGroup") {
    const spacingCard = widget.type === "flagGroup"
      ? `<div class="card">${row("Отступ", spacingControl(ui.added.has("flagHorizontal") ? "size.inset.x" : "size.inset.y", "Отступ между вариантами", 40))}</div>`
      : "";
    return fontControls("styles.rest") +
      `<div class="card">${row("Маркер", textColorButton("styles.active.marker"))}</div>` + spacingCard;
  }
  if (selection) return `<div class="tabs selection-tabs" role="group" aria-label="Состояние поля">${tabs}</div>
    ${hasSelectionBorder(widget.type) ? `<div class="card">${row("Границы", fieldColorButton("border-color", "Границы", style.borderColor, style.borderAlpha) +
      (style.borderColor ? '<button class="border-reset field-color-reset" type="button" data-border-reset aria-label="Убрать границы"><img src="assets/border-reset.svg" width="9" height="9" alt=""></button>' : ""))}</div>
    <div class="card">${row("Фон", backgroundEditor(style))}</div>` : ""}
    ${fontControls(path)}
    ${style.marker ? markerCard(path) : ""}`;
  return `<div class="tabs" role="group" aria-label="Состояние поля">${tabs}</div>
  <div class="card field-geometry">
    ${radiusEditor(path, style)}
    ${borderEditor(path, style)}
  </div>
  <div class="card field-effects">
    ${row("Фон", backgroundEditor(style))}
    ${shadowEditor(style.shadow)}
  </div>${fontControls(path, !widget.dateFormat)}${style.calendar ? calendarControls(path + ".calendar") : ""}
  <div class="card">${spacingEditor("inset", "Отступы", "Отступ текста в области ввода", 40, true)}</div>`;
}

function labelView() {
  return `${fontControls("label")}
    <div class="card">${row("Отступ до области ввода", numberInput("label.gap", "Отступ до области ввода", 0, 60))}</div>`;
}

const dimensionModes = {
  fixed: ["фиксированная", "px"],
  relative: ["относительная", "%"],
  auto: ["по контенту", "auto"],
  fill: ["заполнить"],
};

function dimensionModePicker(dimension, label) {
  const menuId = `size-mode-${dimension}`;
  const selected = widget.size.dimensionModes[dimension];
  const [name, unit] = dimensionModes[selected];
  const title = selected === "fixed" || selected === "relative" ? unit : name;
  const noun = dimension === "width" ? "ширину" : "высоту";
  return `<span class="dimension-mode">
    <button class="dimension-mode-trigger" type="button" data-text-styles aria-expanded="false"
      aria-controls="${menuId}" aria-label="${label}: ${title}">${title}</button>
    <span class="text-style-menu dimension-mode-menu" id="${menuId}" data-dimension="${dimension}" role="group" aria-label="${label}" hidden>
      <span class="text-style-options">
        ${Object.entries(dimensionModes).map(([mode, [name, unit]]) => {
          const caption = unit ? `${name} (${unit})` : name;
          if (mode === "relative") return `<span class="text-style-option">${caption}</span>`;
          return `<button class="text-style-option${mode === selected ? " selected" : ""}" type="button"
            data-dimension-mode="${mode}" aria-pressed="${mode === selected}">${caption}</button>`;
        }).join("")}
        <span class="dimension-mode-heading">Добавить</span>
        <span class="text-style-option">Min ${noun}</span>
        <span class="text-style-option">Max ${noun}</span>
      </span>
      <button class="text-style-close" type="button" data-close-text-styles aria-label="Закрыть меню"><img src="assets/close.svg" width="12" height="12" alt=""></button>
    </span>
  </span>`;
}

function spacingSides({ x, y, sides: values, expanded }) {
  return expanded ? values : [y, x, y, x];
}

function resetButtonSpacing(inset = widget.size.buttonInset) {
  Object.assign(widget.size, {
    buttonInset: inset,
    buttonInner: { x: inset, y: 0, expanded: false, sides: [0, inset, 0, inset] },
    buttonGap: 8,
  });
}

function defaultSizeInset() {
  const x = widget.preset === "filled" ? 4 : isOptionGroup(widget.type) ? 12 : 0;
  return { x, y: 0, expanded: false, sides: [0, x, 0, x] };
}

function inputInsetOverride(horizontalOnly = false) {
  const values = spacingSides(widget.size.inset);
  const defaults = spacingSides(defaultSizeInset());
  const sides = horizontalOnly ? [3, 1] : [0, 1, 2, 3];
  return sides.some(index => values[index] !== defaults[index])
    ? `Отступ - ${sides.map(index => `${values[index]}px`).join(" ")}` : "";
}

function sizeOverrides() {
  const { size } = widget;
  const hints = dimensionHints();
  const changes = [];
  if (size.width !== null || size.dimensionModes.width !== "fill") {
    changes.push(`Ширина - ${size.width ?? hints.width}px`);
  }
  if (size.height !== null || size.dimensionModes.height !== "auto") {
    changes.push(`Высота - ${size.height ?? hints.height}px`);
  }
  const insetChange = widget.type === "radioGroup" && inputInsetOverride();
  if (insetChange) changes.push(insetChange);
  return changes;
}

function resetSizeOverrides(heightHint = defaultSize.height) {
  Object.assign(widget.size, {
    width: null, height: null, heightHint, heightOffset: 0,
    outlineWidth: defaultSize.width, dimensionModes: { width: "fill", height: "auto" },
  });
  if (widget.type === "radioGroup") widget.size.inset = defaultSizeInset();
}

function heightExtras() {
  const [top, , bottom] = spacingSides(widget.size.inner);
  const nameRow = ui.added.has("fullNameTwoRows") ? defaultSize.height : 0;
  const groupRows = isOptionGroup(widget.type) && !ui.added.has("flagHorizontal") ? Math.max(0, widget.listOptions.length - 1) : 0;
  const rowHeight = widget.type === "flagGroup" && widget.checkboxSize === "l" ? 32 : defaultSize.height;
  const rowGap = widget.type === "flagGroup" ? widget.size.inset.y : 0;
  return top + bottom + labelRowHeight() + nameRow + groupRows * (rowHeight + rowGap);
}

function dimensionHints() {
  const { dimensionModes, heightHint, outlineWidth } = widget.size;
  const style = widget.styles[ui.view === "field" ? ui.state : "rest"];
  const fontSize = widget.label.text && widget.label.placement === "left"
    ? Math.max(style.fontSize, widget.label.fontSize) : style.fontSize;
  const [top, , bottom] = style.borderMode === "sides" ? style.borders : [style.borderWidth, 0, style.borderWidth];
  let contentHeight = Math.ceil(fontSize * 1.2) + (style.borderColor ? top + bottom : 0);
  if (widget.checkboxSize === "l") contentHeight = Math.max(contentHeight, 32);
  if (widget.type === "booleanButtons" && !widget.defaultValue) {
    const [innerTop, , innerBottom] = spacingSides(widget.size.buttonInner);
    const textHeight = Math.ceil(widget.styles.rest.fontSize * 1.2);
    contentHeight = Math.max(contentHeight, textHeight + innerTop + innerBottom + 2);
  }
  return {
    width: dimensionModes.width === "auto" ? contentWidth : outlineWidth,
    height: (dimensionModes.height === "auto" ? Math.max(heightHint, contentHeight) : heightHint) + heightExtras(),
  };
}

function previewDimensions() {
  const { size } = widget;
  const hints = dimensionHints();
  if (size.width !== null) hints.width = size.width;
  if (size.height !== null) hints.height = size.height + heightExtras() - size.heightOffset;
  return hints;
}

function setDimensionMode(dimension, mode) {
  widget.size.dimensionModes[dimension] = mode;
  const picker = content.querySelector(`#size-mode-${dimension}`)?.parentElement;
  if (picker) picker.outerHTML = dimensionModePicker(dimension, dimension === "width" ? "Режим ширины" : "Режим высоты");
}

function labelRowHeight() {
  const { text, placement, fontSize } = widget.label;
  if (!text || placement === "left" || placement === "none") return 0;
  return placement === "above" ? 24 : Math.max(16, Math.ceil(fontSize * 1.2) + 1);
}

function dimensionControl(dimension, label, min, max) {
  const placeholder = dimensionHints()[dimension];
  return `<span class="dimension-control">${numberInput("size." + dimension, label, min, max, placeholder)}${dimensionModePicker(dimension, dimension === "width" ? "Режим ширины" : "Режим высоты")}</span>`;
}

function spacingControl(path, label, max, vertical = false) {
  const icon = path === "size.buttonGap" || (path === "size.inset.x" && isOptionGroup(widget.type)) || (path === "size.inset.y" && widget.type === "flagGroup") ? "spacing-option-group.svg"
    : vertical ? "spacing-vertical.svg" : "spacing-horizontal.svg";
  return `<span class="spacing-control"><img class="spacing-icon" src="assets/${icon}" width="12" height="12" alt="">${numberInput(path, label, 0, max)}</span>`;
}

function positionPicker(axis, label, start, end) {
  const options = { default: "По умолчанию", start, center: "По центру", end };
  const selected = widget.size[axis];
  const menuId = `size-position-${axis}`;
  return `<span class="text-style-anchor">
    <button class="link text-style-link position-trigger" type="button" data-text-styles
      aria-expanded="false" aria-controls="${menuId}" aria-label="${label}: ${options[selected]}">${options[selected]}</button>
    <span class="text-style-menu position-menu" id="${menuId}" role="group" aria-label="${label}" hidden>
      <span class="text-style-options" role="list">
        ${Object.entries(options).map(([value, title]) => `<span class="text-style-option${value === selected ? " selected" : ""}" role="listitem"${value === selected ? ' aria-current="true"' : ""}>${title}</span>`).join("")}
      </span>
      <button class="text-style-close" type="button" data-close-text-styles aria-label="Закрыть меню положения"><img src="assets/close.svg" width="12" height="12" alt=""></button>
    </span>
  </span>`;
}

function spacingEditor(key, title, label, max, horizontalOnly = false) {
  const path = "size." + key;
  const { expanded } = widget.size[key];
  const fields = expanded
    ? sideInputs(path + ".sides", label, max, horizontalOnly)
    : spacingControl(path + ".x", label + (horizontalOnly ? "" : " по горизонтали"), max) +
      (horizontalOnly ? "" : spacingControl(path + ".y", label + " по вертикали", max, true));
  const toggleLabel = horizontalOnly
    ? `Отступы в области ввода: ${expanded ? "общее значение" : "по сторонам"}`
    : `${title} отступы: ${expanded ? "по осям" : "по сторонам"}`;
  return `<div class="row spacing-editor-row">
    <span class="row-label">${title}</span>${fields}
    <button class="spacing-toggle" type="button" data-spacing-toggle="${key}"
      aria-label="${toggleLabel}" aria-pressed="${expanded}">&#xebce;</button>
  </div>`;
}

function sizeView() {
  return `<div class="card size-dimensions">
    ${row("Ширина", dimensionControl("width", "Ширина поля", 80, 700))}
    ${row("Высота", dimensionControl("height", "Высота поля", 24, 200))}
  </div>
  <div class="card size-position">
    <strong class="size-card-heading">Положение</strong>
    ${row("По вертикали", positionPicker("vertical", "Положение по вертикали", "Сверху", "Снизу"))}
    ${row("По горизонтали", positionPicker("horizontal", "Положение по горизонтали", "Слева", "Справа"))}
  </div>
  <div class="card size-spacing${isSelectionType(widget.type) ? " selection-spacing" : ""}">
    <strong class="size-card-heading">Отступы</strong>
    ${spacingEditor("outer", "Внешние", "Внешний отступ", 64)}
    ${spacingEditor("inner", "Внутренние", "Внутренний отступ", 40)}
    ${widget.type === "radioGroup" ? spacingEditor("inset", "В области ввода", "Отступ текста в области ввода", 40, true) : ""}
  </div>`;
}

const renderView = { main: mainView, field: fieldView, label: labelView, size: sizeView };

function showSettings(focusSelector) {
  const title = document.querySelector("#window-title");
  const isMain = ui.view === "main";
  document.querySelector(".settings").classList.toggle("detail-settings", !isMain);
  title.textContent = isMain ? widgetTypes[widget.type].title : views[ui.view];
  title.hidden = !isMain;
  title.classList.toggle("is-main", isMain);
  document.querySelector(".detail-heading").hidden = isMain;
  document.querySelector(".detail-title").textContent = views[ui.view];
  document.querySelector(".header-size").hidden = ui.view !== "size";
  content.dataset.view = ui.view;
  content.innerHTML = renderView[ui.view]();
  for (const button of document.querySelectorAll(".size-steps [data-step]")) {
    button.disabled = widget.checkboxSize === (button.dataset.step === "-4" ? "s" : "l");
  }
  positionAddMenu();
  syncShadowControls();
  if (focusSelector) document.querySelector(focusSelector)?.focus();
}

function applyTypography(element, style) {
  element.style.fontFamily = fontFamily(style.font);
  element.style.fontSize = style.fontSize + "px";
  element.style.fontWeight = style.bold ? "bold" : style.fontWeight ?? 400;
  element.style.fontStyle = style.italic ? "italic" : "normal";
  element.style.textDecoration = [style.underline && "underline", style.strike && "line-through"].filter(Boolean).join(" ") || "none";
  element.style.color = colorFill(style.color, style.colorAlpha ?? 100);
}

function applyPreviewGeometry(wrap, style) {
  wrap.style.borderRadius = style.radiusMode === "corners"
    ? style.cornerRadii.map(radius => radius + "px").join(" ")
    : style.radius + "px";
  wrap.style.borderStyle = style.borderLine;
  wrap.style.borderColor = colorFill(style.borderColor, style.borderAlpha);
  wrap.style.borderWidth = !style.borderColor ? "0px" : style.borderMode === "sides"
    ? style.borders.map(width => width + "px").join(" ") : style.borderWidth + "px";
  wrap.style.setProperty("--preview-input-border-width", wrap.style.borderBottomWidth);
  wrap.style.background = colorFill(style.background, style.backgroundAlpha);
  const shadow = ui.view === "field" && shadowDraft ? shadowDraft : style.shadow;
  wrap.style.boxShadow = shadow
    ? `${shadow.x}px ${shadow.y}px ${shadow.blur}px ${shadow.spread}px ${colorFill(shadow.color, shadow.alpha)}`
    : "none";
}

function updatePreview() {
  const state = ui.view === "field" ? ui.state
    : isSelectionType(widget.type) && hasAppearancePart("field")
      ? preview.matches(":focus-within") ? "active" : preview.matches(":hover") ? "hover" : "rest"
      : "rest";
  const style = widget.styles[state];
  const { size, label } = widget;
  const required = ui.added.has("required");
  const [outerTop, outerRight, outerBottom, outerLeft] = spacingSides(size.outer);
  const [innerTop, innerRight, innerBottom, innerLeft] = spacingSides(size.inner);
  const dimensions = previewDimensions();
  const labelHeight = labelRowHeight();
  const labelAbove = labelHeight > 0 && label.placement === "above";
  layout.classList.toggle("with-label-above", labelAbove);
  size.outlineWidth = Math.max(size.outlineWidth, dimensions.width);
  layout.style.width = size.outlineWidth + "px";
  previewFrame.style.width = `${dimensions.width - 2}px`;
  resetWidgetButton.disabled = !ui.added.size && JSON.stringify(widget) === defaultWidget;
  const horizontal = size.horizontal === "default" ? "start" : size.horizontal;
  previewFrame.style.maxWidth = `calc(100% - ${outerLeft + outerRight + 2}px)`;
  previewFrame.style.marginInline = {
    start: `${outerLeft + 1}px auto`,
    center: "auto",
    end: `auto ${outerRight + 1}px`,
  }[horizontal];
  previewFrame.style.marginBlock = `${outerTop}px ${outerBottom}px`;
  previewFrame.style.height = dimensions.height + "px";
  previewFrame.style.paddingBlock = `${innerTop}px ${innerBottom}px`;
  previewFrame.style.paddingInline = `${innerLeft}px ${innerRight}px`;
  preview.style.alignItems = size.vertical === "default" ? "center" : size.vertical;
  preview.style.gap = label.gap + "px";
  const isPeriod = widget.type === "period";
  previewPeriodEndWrap.hidden = !isPeriod;
  previewPeriodDash.hidden = !isPeriod;
  previewFullName.hidden = !widget.nameParts;
  const isBooleanButtons = widget.type === "booleanButtons";
  const isBoolean = widget.type === "boolean" || isBooleanButtons;
  const isFlag = widget.type === "flag";
  const isFlagGroup = isOptionGroup(widget.type);
  const isList = widget.type === "list";
  const isEmployee = widget.type === "employee";
  previewEmployeeIcon.hidden = !isEmployee;
  previewEmployeeReset.hidden = !isEmployee || !widget.defaultValue;
  previewText.readOnly = isEmployee;
  previewInputWrap.hidden = Boolean(widget.nameParts) || isBoolean || isList || isFlag || isFlagGroup;
  previewList.hidden = !isList;
  previewBoolean.hidden = !isBoolean;
  previewFlag.hidden = !isFlag;
  previewFlagGroup.hidden = !isFlagGroup;
  if (isFlagGroup) updateFlagGroupPreview(required);
  if (isFlag) {
    const checkbox = previewFlag.querySelector("input");
    const flagText = ui.added.has("flagText") ? widget.flagText : "";
    checkbox.defaultChecked = widget.defaultValue === "yes";
    checkbox.required = required;
    checkbox.setAttribute("aria-label", flagText || label.text || "Флаг");
    previewFlag.querySelector(".preview-flag-text").textContent = flagText;
    previewFlag.querySelector(".preview-flag-info").hidden = !ui.added.has("description");
    previewFlag.dataset.textSide = widget.flagTextSide;
  }
  if (isBoolean) {
    previewBoolean.classList.toggle("preview-boolean-buttons", isBooleanButtons);
    previewBoolean.innerHTML = isBooleanButtons
      ? widget.defaultValue ? `<span>${booleanValues[widget.defaultValue]}</span>`
        : '<span class="preview-boolean-pill">Да</span><span class="preview-boolean-pill">Нет</span>'
      : booleanValue(widget.defaultValue);
    previewBoolean.classList.toggle("boolean-required", required);
    if (isBooleanButtons) {
      previewBoolean.style.gap = size.buttonGap + "px";
      for (const pill of previewBoolean.querySelectorAll(".preview-boolean-pill")) {
        pill.style.padding = spacingSides(size.buttonInner).map(value => value + "px").join(" ");
        if (widget.buttonPreset.startsWith("link")) pill.style.paddingInline = "0";
        applyPreviewGeometry(pill, style);
      }
    }
  }
  previewFullName.classList.toggle("full-name-two-rows", ui.added.has("fullNameTwoRows"));
  const wraps = widget.nameParts ? [previewFullName] : isPeriod ? [previewInputWrap, previewPeriodEndWrap] : [previewInputWrap];
  for (const wrap of wraps) {
    applyPreviewGeometry(wrap, style);
    // Keep the text aligned with the preset that has a 1px bottom border.
    wrap.style.paddingBottom = widget.preset === "filled" && wrap.style.borderBottomWidth === "0px" ? "1px" : "";
  }
  preview.dataset.state = state;
  const type = widgetTypes[widget.type];
  preview.setAttribute("aria-label", widget.name || type.previewLabel);
  const floatingLabel = label.placement === "small-above";
  previewFrame.dataset.placement = label.placement;
  const phone = widget.phone;
  previewPhoneFlag.hidden = !phone || !ui.added.has("phoneFormat") || phone.flag === "hidden";
  if (!previewPhoneFlag.hidden) {
    previewPhoneFlag.dataset.side = phone.flag;
  }
  previewCalendar.hidden = !style.calendar;
  if (style.calendar) {
    const { color, colorAlpha, size: iconSize, gap } = style.calendar;
    previewCalendar.style.color = colorFill(color, colorAlpha);
    previewCalendar.style.fontSize = (iconSize * 2 / 3) + "px";
    previewCalendar.style.marginInlineStart = (gap - label.gap) + "px";
  }
  const labelContainer = labelHeight ? previewFrame : previewText.closest(".widget-content");
  if (previewLabel.parentElement !== labelContainer) labelContainer.prepend(previewLabel);
  previewLabel.textContent = label.text;
  previewLabel.hidden = !label.text || label.placement === "none";
  const inputFormat = widget.dateFormat?.split("-")[0];
  const defaultPlaceholder = inputFormat ? datePlaceholder(inputFormat) : type.placeholder;
  previewInputWrap.classList.toggle("preview-date", Boolean(widget.dateFormat));
  if (widget.dateFormat) {
    const segments = dateFormatParts(inputFormat);
    const digits = segments.reduce((length, { token }) => length + token.length, 0);
    for (const wrap of wraps) wrap.style.setProperty("--date-format-width", (digits + (segments.length - 1) / 2) + "ch");
  }
  previewPeriodEndWrap.classList.toggle("preview-date", isPeriod);
  if (type.inputMode) previewText.inputMode = type.inputMode;
  else previewText.removeAttribute("inputmode");
  const placeholder = (canShowHint() && widget.placeholder) || defaultPlaceholder;
  const showNameAsPlaceholder = floatingLabel || label.placement === "none";
  previewText.placeholder = (showNameAsPlaceholder && label.text) || placeholder;
  previewText.required = required;
  previewText.setAttribute("aria-label", label.text || widget.name || type.previewLabel);
  const [, insetRight, , insetLeft] = spacingSides(size.inset);
  const inset = `${insetLeft}px ${insetRight}px`;
  const insetWrap = isEmployee || !previewPhoneFlag.hidden;
  previewInputWrap.style.paddingInline = insetWrap ? inset : "";
  previewText.style.paddingInline = insetWrap ? "0" : inset;
  previewText.style.textAlign = style.align;
  applyTypography(previewText, style);
  previewInputWrap.classList.toggle("preview-sample-width", widget.type === "phone" || widget.type === "ip");
  updateSampleInputWidths();
  if (isPeriod) {
    previewText.setAttribute("aria-label", "Начало периода");
    previewPeriodEnd.placeholder = defaultPlaceholder;
    previewPeriodEnd.style.paddingInline = previewText.style.paddingInline;
    previewPeriodEnd.style.textAlign = style.align;
    applyTypography(previewPeriodEnd, style);
    applyTypography(previewPeriodDash, style);
  }
  if (widget.nameParts) {
    previewFullName.style.paddingInline = previewText.style.paddingInline;
    previewNameParts[0].required = required;
    for (const input of previewNameParts) {
      input.style.textAlign = style.align;
      applyTypography(input, style);
    }
  }
  if (isList) updateListPreview(required);
  if (isList || isBoolean || isFlag || isFlagGroup) {
    const selection = isList ? previewList : isBoolean ? previewBoolean : isFlag ? previewFlag : previewFlagGroup;
    if (!isFlag && !isFlagGroup) {
      applyTypography(selection, isBooleanButtons && widget.defaultValue ? { ...style, color: "#000000", colorAlpha: 100 } : style);
    }
    if (style.icon) {
      const icon = selection.querySelector(".boolean-yes");
      if (icon) {
        icon.style.color = colorFill(style.icon.color, style.icon.colorAlpha ?? 100);
        icon.style.fontSize = style.icon.size + "px";
      }
      selection.style.gap = style.icon.gap + "px";
    }
    if (isFlag || isFlagGroup) {
      selection.classList.toggle("accented-flag", widget.accented);
      if (widget.checkboxSize) selection.dataset.checkboxSize = widget.checkboxSize;
      else delete selection.dataset.checkboxSize;
      const unselectedStyle = state === "active" ? widget.styles.rest : style;
      const selectedStyle = widget.styles.active;
      selection.style.setProperty("--selected-option-border", colorFill(selectedStyle.borderColor, selectedStyle.borderAlpha));
      selection.style.setProperty("--selected-option-background", colorFill(selectedStyle.background, selectedStyle.backgroundAlpha));
      selection.style.setProperty("--selected-option-marker", colorFill(selectedStyle.marker.color, selectedStyle.marker.colorAlpha ?? 100));
      selection.style.setProperty("--unselected-option-border", colorFill(unselectedStyle.borderColor, unselectedStyle.borderAlpha));
      selection.style.setProperty("--unselected-option-background", colorFill(unselectedStyle.background, unselectedStyle.backgroundAlpha));
      for (const option of selection.querySelectorAll("input")) {
        const caption = option.nextElementSibling;
        if (caption) applyTypography(caption, option.checked ? selectedStyle : unselectedStyle);
      }
      if (isFlagGroup) {
        const options = selection.querySelector(".preview-flag-options");
        options.style.columnGap = ((insetLeft + insetRight) / 2 + 4) + "px";
        options.style.rowGap = widget.type === "flagGroup" ? size.inset.y + "px" : "";
      }
    }
  }
  applyTypography(previewLabel, label);
  previewLabel.style.flexBasis = floatingLabel ? labelHeight + "px" : "";
  if (ui.view === "size") {
    for (const [dimension, hint] of Object.entries(dimensionHints())) {
      content.querySelector(`[data-model="size.${dimension}"]`).placeholder = hint;
    }
  }
}

function applyPreset(preset) {
  for (const [state, style] of Object.entries(widget.styles)) {
    Object.assign(style, fieldGeometry(state, preset));
  }
  widget.size.inset = defaultSizeInset();
}

function syncShadowControls(source) {
  if (!shadowDraft) return;
  const initial = widget.styles[ui.state].shadow || defaultShadow;
  const reset = content.querySelector('[data-shadow-action="reset"]');
  reset.disabled = Object.keys(defaultShadow).every(key => shadowDraft[key] === initial[key]);
  for (const input of content.querySelectorAll("[data-shadow-param]")) {
    const value = shadowDraft[input.dataset.shadowParam];
    if (input !== source) input.value = value;
    if (input.type === "range") {
      input.style.setProperty("--shadow-range-progress", (value - Number(input.min)) / (10 - Number(input.min)) * 100 + "%");
    }
  }
}

function updateModel(event) {
  const input = event.target;
  if ("listDraft" in input.dataset && listEdit) {
    listEdit.value = input.value;
    return;
  }
  if (input.dataset.shadowParam && shadowDraft) {
    const key = input.dataset.shadowParam;
    if (Number.isFinite(input.valueAsNumber)) {
      shadowDraft[key] = Math.round(Math.min(Number(input.max), Math.max(Number(input.min), input.valueAsNumber)));
    }
    syncShadowControls(event.type === "input" ? input : undefined);
    updatePreview();
    return;
  }
  if ("periodEndpoint" in input.dataset) {
    if (event.type !== "input") return;
    applyDateMask(input, widget.dateFormat.split("-")[0]);
    const [start, end] = [...content.querySelectorAll("[data-period-endpoint]")].map(field => field.value);
    widget.defaultValue = end ? start + periodSeparator + end : start;
    widget.dateValueFormat = widget.dateFormat;
    previewDateInput = null;
    setPreviewValue(widget.defaultValue);
    updatePreview();
    return;
  }
  const path = input.dataset.model;
  if (!path || (event.type === "input" && input.tagName === "SELECT")) return;
  if (path === "defaultValue" && widget.dateFormat) applyDateMask(input, widget.dateFormat);
  if (path === "defaultValue" && widget.maskPattern) applyTextMask(input);
  if (path === "defaultValue" && widget.type === "phone") applyPhoneMask(input);
  if (path === "defaultValue" && widget.type === "ip") applyIpMask(input);
  if (path === "maskPattern" && event.type === "input") {
    widget.maskPattern = input.value;
    widget.defaultValue = formatMaskedText(widget.defaultValue, widget.maskPattern);
    content.querySelector('[data-model="defaultValue"]').value = widget.defaultValue;
    previewText.value = formatMaskedText(previewText.value, widget.maskPattern);
    updatePreview();
    return;
  }
  const previous = modelAt(path);
  const dimension = path === "size.width" ? "width" : path === "size.height" ? "height" : null;
  if (input.type === "number") {
    const committed = event.type === "change";
    if (input.value === "" && input.hasAttribute("placeholder") && !input.validity.badInput) {
      setModel(path, null);
      if (dimension === "height") widget.size.heightOffset = 0;
      updatePreview();
      return;
    }
    if (input.value === "" && !committed) return;
    const number = input.value === "" ? modelAt(path) : Math.max(+input.min, Math.min(+input.max, input.valueAsNumber));
    if (!Number.isFinite(number)) return;
    setModel(path, number);
    if (dimension && event.type === "input") {
      if (dimension === "height") widget.size.heightOffset = heightExtras();
      if (widget.size.dimensionModes[dimension] !== "fixed") setDimensionMode(dimension, "fixed");
    }
    if (committed) input.value = number;
  } else {
    setModel(path, input.value);
    if (path.startsWith("nameParts.") && event.type === "input") {
      previewNameParts[Number(path.split(".")[1])].value = input.value;
    }
    if (path === "defaultValue") {
      if (widget.dateFormat) widget.dateValueFormat = widget.dateFormat;
      if (event.type === "input") {
        previewDateInput = null;
        setPreviewValue(input.value);
      }
    }
  }
  if (path.endsWith(".fontSize") && modelAt(path) !== previous) {
    refreshFontWarning(path.slice(0, -".fontSize".length));
  }
  updatePreview();
}

const stage = document.querySelector(".settings-stage");
const systemViewInputs = document.querySelectorAll('input[name="system-view"]');

let systemView = "initial";

function loadSystemView(view, type = widget.type) {
  systemView = view;
  colorDialog.close();
  shadowDraft = null;
  widget = createWidget(type);
  listEdit = null;
  defaultWidget = JSON.stringify(widget);
  Object.assign(ui, { view: "main", state: "rest", menu: "" });
  ui.added.clear();
  if (view === "maximum") {
    for (const [id] of [...widgetFooterOptions(), ...widgetLimitOptions()]) {
      if (id !== "limits") ui.added.add(id);
    }
    if (separateAppearance && ui.added.has("appearance")) {
      ui.added.delete("appearance");
      for (const part of appearanceParts) ui.added.add(`appearance-${part}`);
    }
    const { label, ...values } = widgetTypes[type].maximum;
    Object.assign(widget, structuredClone(values));
    Object.assign(widget.label, { text: label, placement: "left" });
  }
  previewDateInput = null;
  previewFlagGroupMarkup = "";
  previewFlag.querySelector("input").checked = widget.defaultValue === "yes";
  setPreviewValue(widget.defaultValue);
  previewNameParts.forEach((input, index) => { input.value = widget.nameParts?.[index] ?? ""; });
  for (const input of systemViewInputs) input.checked = input.value === view;
  showSettings();
  updatePreview();
}

for (const input of systemViewInputs) input.addEventListener("change", () => {
  if (input.checked) loadSystemView(input.value);
});

for (const input of document.querySelectorAll('input[name="system-widget-type"]')) {
  input.addEventListener("change", () => {
    if (input.checked) loadSystemView(systemView, input.value);
  });
}

for (const input of document.querySelectorAll('input[name="appearance-mode"]')) {
  input.addEventListener("change", () => {
    if (!input.checked) return;
    separateAppearance = input.value === "separate";
    if (separateAppearance && ui.added.delete("appearance")) {
      for (const part of appearanceParts) ui.added.add(`appearance-${part}`);
    } else if (!separateAppearance && appearanceParts.some(hasAppearancePart)) {
      for (const part of appearanceParts) ui.added.delete(`appearance-${part}`);
      ui.added.add("appearance");
    }
    ui.menu = "";
    showSettings();
    updatePreview();
  });
}

function resetAppearancePart(part, defaults) {
  const buttonSpacing = ["buttonInset", "buttonInner", "buttonGap"];
  if (part === "field") {
    widget.preset = defaults.preset;
    widget.accented = defaults.accented;
    widget.styles = defaults.styles;
    if (widget.type === "booleanButtons") {
      widget.buttonPreset = defaults.buttonPreset;
      widget.buttonColor = defaults.buttonColor;
      resetButtonSpacing();
    }
    if (!isSelectionType(widget.type) || widget.type === "flagGroup") widget.size.inset = defaults.size.inset;
  } else if (part === "size") {
    const { inset } = widget.size;
    if (widget.type === "booleanButtons") {
      for (const key of buttonSpacing) defaults.size[key] = widget.size[key];
    }
    widget.size = defaults.size;
    if (widget.type !== "radioGroup") widget.size.inset = inset;
  } else {
    const { text, placement } = widget.label;
    widget.label = { ...defaults.label, text, placement };
    if (placement === "small-above") applyTextPreset(widget.label, "secondary");
  }
}

function clearMaximumSelection() {
  document.querySelector('input[name="system-view"][value="maximum"]').checked = false;
}

for (const event of ["pointerenter", "pointerleave", "focusin", "focusout"]) {
  preview.addEventListener(event, () => {
    if (ui.view !== "field" && isSelectionType(widget.type) && hasAppearancePart("field")) queueMicrotask(updatePreview);
  });
}
previewFlagGroup.addEventListener("change", updatePreview);
previewFlag.addEventListener("change", updatePreview);

for (const input of [previewText, previewPeriodEnd]) {
  input.addEventListener("beforeinput", deleteThroughDateSeparator);
  input.addEventListener("input", () => {
    if (widget.maskPattern && input === previewText) applyTextMask(input);
    if (widget.type === "phone" && input === previewText) applyPhoneMask(input);
    if (widget.type === "ip" && input === previewText) applyIpMask(input);
    if (!widget.dateFormat) return;
    applyDateMask(input, widget.dateFormat.split("-")[0]);
    const value = widget.type === "period" && previewPeriodEnd.value
      ? previewText.value + periodSeparator + previewPeriodEnd.value : previewText.value;
    previewDateInput = { value, format: widget.dateFormat };
  });
}
stage.addEventListener("beforeinput", event => {
  if (event.target.id === "date-default" || event.target.id === "date-default-end" ||
      (widget.type === "phone" && event.target.dataset.model === "defaultValue")) deleteThroughDateSeparator(event);
});
stage.addEventListener("keydown", event => {
  if (!("listDraft" in event.target.dataset) || !["Enter", "Escape"].includes(event.key)) return;
  event.preventDefault();
  event.stopPropagation();
  finishListEdit(event.key === "Enter");
});
stage.addEventListener("input", updateModel);
stage.addEventListener("change", updateModel);
previewEmployeeReset.addEventListener("click", () => {
  widget.defaultValue = "";
  setPreviewValue("");
  showSettings();
  updatePreview();
  previewText.focus();
});
stage.addEventListener("pointerover", event => {
  const notice = event.target.closest(".font-overrides");
  if (notice && !notice.contains(event.relatedTarget)) positionFontNotice(notice);
});
stage.addEventListener("pointerout", event => {
  const notice = event.target.closest(".font-overrides");
  if (notice && !notice.contains(event.relatedTarget)) delete notice.dataset.dismissed;
});
stage.addEventListener("focusin", event => {
  const notice = event.target.closest(".font-overrides");
  if (notice && !notice.contains(event.relatedTarget)) {
    delete notice.dataset.dismissed;
    positionFontNotice(notice);
  }
});

function positionFontNotice(notice) {
  delete notice.dataset.below;
  const panel = notice.querySelector(".font-overrides-panel");
  if (panel.getBoundingClientRect().top < 8) notice.dataset.below = "true";
}

stage.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const { view, state, format, step } = button.dataset;
  if ("resetWidget" in button.dataset) {
    loadSystemView("initial");
    return;
  } else if (view) {
    colorDialog.close();
    shadowDraft = null;
    const previousView = ui.view;
    ui.view = view;
    if (view === "field") ui.state = "rest";
    const focusSelector = view === "main"
      ? `.arrow[data-view="${previousView}"]`
      : ".detail-back";
    showSettings(focusSelector);
  } else if (state) {
    colorDialog.close();
    shadowDraft = null;
    ui.state = state;
    showSettings(`[data-state="${state}"]`);
  } else if (format) {
    setModel(format, !modelAt(format));
    button.setAttribute("aria-pressed", modelAt(format));
    refreshFontWarning(format.slice(0, format.lastIndexOf(".")));
  } else if ("closeFontOverrides" in button.dataset) {
    const notice = button.closest(".font-overrides");
    notice.dataset.dismissed = "true";
    const trigger = notice.parentElement.querySelector(".text-style-link, .style-picker, .checkbox-preset-trigger, .boolean-button-style-trigger, [data-boolean-button-color], [data-step='4']");
    trigger?.focus();
  } else if ("resetSizeOverrides" in button.dataset) {
    resetSizeOverrides();
    showSettings(".size-steps [data-step='4']");
  } else if ("resetButtonColorOverrides" in button.dataset) {
    resetButtonColorOverrides();
    showSettings("[data-boolean-button-color]");
  } else if ("resetFieldOverrides" in button.dataset) {
    if (widget.type === "booleanButtons") {
      for (const [state, style] of Object.entries(widget.styles)) {
        const base = booleanButtonStyle(state, widget.buttonPreset, widget.buttonColor);
        for (const [, key, alphaKey] of buttonColorProperties) {
          delete base[key];
          delete base[alphaKey];
        }
        applyTextPreset(style, "main");
        Object.assign(style, base);
      }
      resetButtonSpacing();
      showSettings(".boolean-button-style-trigger");
    } else if (button.closest(".checkbox-style-with-overrides")) {
      resetCheckboxPresetOverrides();
      showSettings(".checkbox-preset-trigger");
    } else {
      applyPreset(widget.preset);
      showSettings(".style-picker");
    }
  } else if ("resetFontOverrides" in button.dataset) {
    const picker = button.closest("[data-text-style-path]");
    const style = modelAt(picker.dataset.textStylePath);
    applyTextPreset(style, style.textPreset || "main");
    showSettings(`[aria-controls="${picker.dataset.textStyleId}-style-menu"]`);
  } else if ("removeAppearance" in button.dataset) {
    clearMaximumSelection();
    const defaults = createWidget(widget.type);
    for (const part of appearanceParts) resetAppearancePart(part, defaults);
    ui.state = "rest";
    ui.added.delete("appearance");
    showSettings('.commands [data-add="appearance"]');
  } else if (button.dataset.removeAppearancePart) {
    clearMaximumSelection();
    const part = button.dataset.removeAppearancePart;
    ui.added.delete(`appearance-${part}`);
    resetAppearancePart(part, createWidget(widget.type));
    showSettings(".appearance-command");
  } else if (button.dataset.appearancePart) {
    const part = button.dataset.appearancePart;
    ui.added.add(`appearance-${part}`);
    ui.menu = "";
    showSettings(`[data-remove-appearance-part="${part}"]`);
  } else if ("listDefault" in button.dataset) {
    const index = Number(button.dataset.listDefault);
    const selected = widget.listDefaults.filter(item => item !== index);
    if (selected.length !== widget.listDefaults.length) widget.listDefaults = selected;
    else widget.listDefaults = allowsMultipleListOptions() ? [...selected, index] : [index];
    for (const option of content.querySelectorAll("[data-list-default]")) {
      option.setAttribute("aria-checked", String(widget.listDefaults.includes(Number(option.dataset.listDefault))));
    }
  } else if ("listAdd" in button.dataset || "listEdit" in button.dataset) {
    const index = Number(button.dataset.listEdit ?? widget.listOptions.length);
    listEdit = { index, value: widget.listOptions[index] ?? "" };
    showSettings("[data-list-draft]");
  } else if ("listFinish" in button.dataset) {
    finishListEdit(button.dataset.listFinish === "save");
    return;
  } else if ("listMenu" in button.dataset || "listMenuClose" in button.dataset) {
    const trigger = button.closest(".list-option-menu-anchor").querySelector("[data-list-menu]");
    const open = trigger.getAttribute("aria-expanded") === "false";
    setTextStyleMenu(trigger, open);
    (open ? trigger.nextElementSibling.querySelector("[data-list-menu-close]") : trigger).focus();
    return;
  } else if ("listDuplicate" in button.dataset) {
    const index = Number(button.dataset.listDuplicate);
    widget.listOptions.push(widget.listOptions[index]);
    showSettings(`[data-list-edit="${widget.listOptions.length - 1}"]`);
  } else if ("listDelete" in button.dataset) {
    const index = Number(button.dataset.listDelete);
    widget.listOptions.splice(index, 1);
    const remainingIndices = selected => selected.filter(item => item !== index).map(item => item > index ? item - 1 : item);
    widget.listDefaults = remainingIndices(widget.listDefaults);
    listEdit = null;
    showSettings("[data-list-add]");
  } else if ("listSort" in button.dataset) {
    widget.listSorted = !widget.listSorted;
    showSettings("[data-list-sort]");
  } else if (button.dataset.removeProperty) {
    clearMaximumSelection();
    const id = button.dataset.removeProperty;
    ui.added.delete(id);
    if (id === "listMultiple" && widget.listDefaults) {
      widget.listDefaults = widget.listDefaults.slice(0, 1);
    }
    if (id === "listVisible") widget.listVisibleCount = 6;
    if (id === "timeFormat") setDateFormat(widgetTypes.time.dateFormat);
    if (id === "phoneFormat") widget.phone = createWidget("phone").phone;
    showSettings(widgetLimitOptions().some(([key]) => key === id) ? `.commands [data-add="${id}"], .limits-command` : `.commands [data-add="${id}"]`);
  } else if (button.dataset.removeText) {
    clearMaximumSelection();
    const id = button.dataset.removeText;
    ui.added.delete(id);
    setModel(metadataTextFields[id].path, "");
    if (id === "flagText") widget.flagTextSide = "right";
    showSettings(`.commands [data-add="${id}"]`);
  } else if (button.dataset.labelPlacement) {
    if (button.dataset.labelPlacement === "small-above" && widget.label.placement !== "small-above") {
      applyTextPreset(widget.label, "secondary");
    }
    widget.label.placement = button.dataset.labelPlacement;
    showSettings(".metadata-text-icon");
  } else if (button.dataset.phoneSetting) {
    const { phoneSetting, phoneOption } = button.dataset;
    widget.phone[phoneSetting] = phoneOption;
    showSettings(`[aria-controls="phone-${phoneSetting}-menu"]`);
  } else if (button.dataset.flagTextSide) {
    widget.flagTextSide = button.dataset.flagTextSide;
    showSettings('[aria-controls="flag-text-menu"]');
  } else if ("booleanDefault" in button.dataset) {
    widget.defaultValue = button.dataset.booleanDefault;
    if (widget.type === "flag") previewFlag.querySelector("input").checked = widget.defaultValue === "yes";
    showSettings(".boolean-trigger");
  } else if (button.dataset.dateFormat) {
    setDateFormat(button.dataset.dateFormat);
    showSettings(".date-format-trigger");
  } else if (button.dataset.dimensionMode) {
    const menu = button.closest(".dimension-mode-menu");
    const { dimension } = menu.dataset;
    const mode = button.dataset.dimensionMode;
    if (mode === "fixed") {
      if (widget.size[dimension] === null) {
        widget.size[dimension] = dimensionHints()[dimension];
        if (dimension === "height") widget.size.heightOffset = heightExtras();
      }
    } else {
      widget.size[dimension] = null;
      if (dimension === "height") widget.size.heightOffset = 0;
    }
    widget.size.dimensionModes[dimension] = mode;
    showSettings(`[aria-controls="${menu.id}"]`);
  } else if ("toggleName" in button.dataset) {
    widget.name = widget.name ? "" : widgetTypes[widget.type].maximum.name;
    showSettings("[data-toggle-name]");
  } else if ("toggleEmployeeDefault" in button.dataset || "resetEmployeeDefault" in button.dataset) {
    widget.defaultValue = widget.defaultValue || "resetEmployeeDefault" in button.dataset
      ? "" : widgetTypes.employee.maximum.defaultValue;
    setPreviewValue(widget.defaultValue);
    showSettings("[data-toggle-employee-default]");
  } else if ("removeVariable" in button.dataset) {
    clearMaximumSelection();
    widget.name = "";
    ui.added.delete("variable");
    showSettings('.commands [data-add="variable"]');
  } else if (step) {
    const { height, heightHint, heightOffset } = widget.size;
    const previousHeight = height === null ? heightHint : height - heightOffset;
    const nextHeight = Math.max(defaultSize.height, Math.min(200, previousHeight + Number(step)));
    if (widget.checkboxSize) {
      const index = checkboxSizes.indexOf(widget.checkboxSize) + Math.sign(Number(step));
      if (index < 0 || index >= checkboxSizes.length) return;
      widget.checkboxSize = checkboxSizes[index];
      if (height === null && widget.size.dimensionModes.height === "auto") {
        widget.size.heightHint = checkboxHeights[index];
      }
      const focusStep = index === 0 ? 4 : index === checkboxSizes.length - 1 ? -4 : step;
      showSettings(`${ui.view === "size" ? ".header-size" : ".size-steps"} [data-step="${focusStep}"]`);
    } else if (widget.type === "booleanButtons") {
      resetButtonSpacing(nextHeight >= 48 ? 24 : nextHeight >= 32 ? 16 : 12);
      resetSizeOverrides(nextHeight);
      showSettings(`${ui.view === "size" ? ".header-size" : ".size-steps"} [data-step="${step}"]`);
    } else if (sizeOverrides().length) {
      resetSizeOverrides(nextHeight);
      showSettings(`${ui.view === "size" ? ".header-size" : ".size-steps"} [data-step="${step}"]`);
    } else {
      widget.size.heightHint = nextHeight;
    }
  } else if (button.dataset.spacingToggle) {
    const key = button.dataset.spacingToggle;
    const spacing = widget.size[key];
    if (spacing.expanded) {
      spacing.x = spacing.sides[3];
      spacing.y = spacing.sides[0];
    } else {
      spacing.sides = spacingSides(spacing);
    }
    spacing.expanded = !spacing.expanded;
    showSettings(`[data-spacing-toggle="${key}"]`);
  } else if ("textStyles" in button.dataset) {
    const open = button.getAttribute("aria-expanded") === "false";
    const previous = content.querySelector('[data-text-styles][aria-expanded="true"]');
    if (previous) setTextStyleMenu(previous, false);
    if (open) setTextStyleMenu(button, true);
  } else if ("closeTextStyles" in button.dataset) {
    const trigger = content.querySelector(`[aria-controls="${button.closest("[id]").id}"]`);
    setTextStyleMenu(trigger, false);
    trigger.focus();
  } else if (button.dataset.booleanButtonPreset) {
    const previousPreset = widget.buttonPreset;
    widget.buttonPreset = button.dataset.booleanButtonPreset;
    for (const [state, style] of Object.entries(widget.styles)) {
      const previous = booleanButtonStyle(state, previousPreset, widget.buttonColor);
      const next = booleanButtonStyle(state, widget.buttonPreset, widget.buttonColor);
      for (const [, key, alphaKey] of buttonColorProperties) {
        if (style[key]?.toUpperCase() !== previous[key]?.toUpperCase() ||
            (style[key] && (style[alphaKey] ?? 100) !== previous[alphaKey])) {
          next[key] = style[key];
          next[alphaKey] = style[alphaKey];
        }
      }
      Object.assign(style, next);
    }
    showSettings(".boolean-button-style-trigger");
  } else if ("booleanButtonColor" in button.dataset) {
    colorDialog.open(button, { title: "Цвет", value: widget.buttonColor, onConfirm: value => {
      if (value.color.toLowerCase() !== widget.buttonColor.color.toLowerCase() || value.alpha !== widget.buttonColor.alpha) {
        widget.buttonColor = value;
        resetButtonColorOverrides();
      }
      showSettings("[data-boolean-button-color]");
      updatePreview();
    } });
  } else if (button.dataset.textColor) {
    const path = button.dataset.textColor;
    const style = modelAt(path);
    const label = path === "label";
    colorDialog.open(button, {
      title: path.endsWith(".calendar") ? "Календарь" : path.endsWith(".icon") ? "Иконка" : path.endsWith(".marker") ? "Маркер" : label ? "Метка" : "Текст",
      palette: textColorPalettes[label ? "label" : "text"],
      value: { color: style.color, alpha: style.colorAlpha ?? 100 },
      onConfirm: ({ color, alpha }) => {
        Object.assign(style, { color, colorAlpha: alpha });
        if (ui.view === "main" && path === "styles.rest" && (widget.type === "flag" || widget.type === "flagGroup")) {
          for (const stateStyle of Object.values(widget.styles)) {
            Object.assign(stateStyle, { color, colorAlpha: alpha });
          }
        }
        showSettings(`[data-text-color="${path}"]`);
        updatePreview();
      },
    });
  } else if ("borderColor" in button.dataset) {
    const style = widget.styles[ui.state];
    colorDialog.open(button, { title: "Границы", previewNone: true, value: { color: style.borderColor, alpha: style.borderAlpha }, onConfirm: value => {
      if (!style.borderColor && value.color) {
        style.borderMode = "unified";
        style.borderWidth = 1;
        style.borders.fill(1);
        style.borderLine = "solid";
      }
      style.borderColor = value.color;
      style.borderAlpha = value.alpha;
      showSettings("[data-border-color]");
      updatePreview();
    } });
  } else if ("backgroundColor" in button.dataset) {
    const style = widget.styles[ui.state];
    colorDialog.open(button, { title: "Фон", allowNone: true, value: { color: style.background, alpha: style.backgroundAlpha }, onConfirm: value => {
      style.background = value.color;
      style.backgroundAlpha = value.alpha;
      showSettings("[data-background-color]");
      updatePreview();
    } });
  } else if ("openShadow" in button.dataset) {
    shadowDraft = { ...(widget.styles[ui.state].shadow || defaultShadow) };
    showSettings('[data-shadow-action="cancel"]');
  } else if ("shadowColor" in button.dataset) {
    const editedShadow = shadowDraft;
    colorDialog.open(button, { title: "Цвет", value: editedShadow, onConfirm: ({ color, alpha }) => {
      if (shadowDraft !== editedShadow) return;
      Object.assign(shadowDraft, { color, alpha });
      showSettings("[data-shadow-color]");
      updatePreview();
    } });
  } else if (button.dataset.shadowAction) {
    const style = widget.styles[ui.state];
    const action = button.dataset.shadowAction;
    if (action === "reset") {
      shadowDraft = { ...(style.shadow || defaultShadow) };
      showSettings("[data-shadow-color]");
    } else {
      if (action === "apply") style.shadow = { ...shadowDraft };
      if (action === "remove") style.shadow = null;
      shadowDraft = null;
      showSettings("[data-open-shadow]");
    }
  } else if ("backgroundReset" in button.dataset) {
    const style = widget.styles[ui.state];
    style.background = null;
    style.backgroundAlpha = 100;
    showSettings("[data-background-color]");
  } else if ("borderReset" in button.dataset) {
    widget.styles[ui.state].borderColor = null;
    showSettings("[data-border-color]");
  } else if ("borderMode" in button.dataset) {
    const style = widget.styles[ui.state];
    if (style.borderMode === "sides") {
      style.borderWidth = style.borders[0];
      style.borderMode = "unified";
    } else {
      style.borders.fill(style.borderWidth);
      style.borderMode = "sides";
    }
    showSettings("[data-border-mode]");
  } else if (button.dataset.borderLine) {
    widget.styles[ui.state].borderLine = button.dataset.borderLine;
    showSettings(".border-line-button");
  } else if ("radiusMode" in button.dataset) {
    const style = widget.styles[ui.state];
    const separate = style.radiusMode === "unified";
    style.radiusMode = separate ? "corners" : "unified";
    if (separate) style.cornerRadii.fill(style.radius);
    showSettings("[data-radius-mode]");
  } else if (button.dataset.fontOption) {
    setModel(button.closest(".font-picker").dataset.fontPath, button.dataset.fontOption);
    showSettings(".font-picker-trigger");
  } else if (button.dataset.alignmentOption) {
    setModel(button.closest(".alignment-control").dataset.alignmentPath, button.dataset.alignmentOption);
    showSettings(".alignment-trigger");
  } else if (button.dataset.textPreset) {
    const key = button.dataset.textPreset;
    const picker = button.closest("[data-text-style-path]");
    const style = modelAt(picker.dataset.textStylePath);
    const menuId = picker.querySelector("[data-text-styles]").getAttribute("aria-controls");
    applyTextPreset(style, key);
    showSettings(`[aria-controls="${menuId}"]`);
  } else if ("accented" in button.dataset) {
    const accented = button.dataset.accented === "true";
    widget.accented = accented;
    resetCheckboxPresetOverrides();
    showSettings(".checkbox-preset-trigger");
  } else if (button.dataset.preset) {
    widget.preset = button.dataset.preset;
    applyPreset(widget.preset);
    showSettings('[aria-controls="field-preset-menu"]');
  } else if ("menuToggle" in button.dataset) {
    ui.menu = ui.menu ? "" : "add";
    showSettings(event.detail === 0 && ui.menu ? ".add-menu-item" : "[data-menu-toggle]");
  } else if ("menuClose" in button.dataset) {
    closeFooterMenu(true);
  } else if (button.dataset.add) {
    const option = button.dataset.add;
    if (option === "limits") {
      content.querySelector("#limits-menu button").focus();
    } else if (option === "appearance" && separateAppearance) {
      content.querySelector("#appearance-submenu button").focus();
    } else {
      ui.added.add(option);
      ui.menu = "";
      const model = metadataTextFields[option]?.path;
      const focusTarget = { appearance: "[data-remove-appearance]", variable: "[data-toggle-name]" }[option];
      showSettings(model ? `[data-model="${model}"]` : focusTarget || `[data-remove-property="${option}"]`);
    }
  }
  updatePreview();
});

function setTextStyleMenu(trigger, open) {
  document.getElementById(trigger.getAttribute("aria-controls")).hidden = !open;
  trigger.setAttribute("aria-expanded", String(open));
  if (open && trigger.classList.contains("metadata-text-icon")) positionLabelPlacementMenu();
  if (open && trigger.closest(".footer-popup-anchor")) positionFooterPopup();
}

function positionFooterPopup() {
  const menu = content.querySelector(".footer-popup:not([hidden])");
  if (!menu) return;
  menu.style.removeProperty("--menu-shift");
  const bounds = menu.getBoundingClientRect();
  const shift = Math.min(Math.max(8 - bounds.left, 0), document.documentElement.clientWidth - bounds.right - 22);
  menu.style.setProperty("--menu-shift", shift + "px");
}

function positionLabelPlacementMenu() {
  const menu = content.querySelector(".label-placement-menu:not([hidden])");
  if (!menu) return;
  menu.style.removeProperty("--menu-shift");
  const bounds = menu.getBoundingClientRect();
  const viewportWidth = document.documentElement.clientWidth;
  const shift = Math.min(Math.max(8 - bounds.left, 0), viewportWidth - bounds.right - 22);
  menu.style.setProperty("--menu-shift", shift + "px");
}

function positionAddMenu() {
  const menu = content.querySelector("#add-menu");
  if (!menu) return;
  menu.style.removeProperty("--menu-shift");
  const viewportWidth = document.documentElement.clientWidth;
  const preferred = menu.getBoundingClientRect();
  const shift = Math.min(Math.max(8 - preferred.left, 0), viewportWidth - preferred.right - 22);
  menu.style.setProperty("--menu-shift", shift + "px");
  const bounds = menu.getBoundingClientRect();
  const space = 240;
  menu.dataset.submenuSide = viewportWidth - bounds.right >= space
    ? "right" : bounds.left >= space ? "left" : "below";
  if (menu.dataset.submenuSide === "below") {
    for (const row of menu.querySelectorAll(".limits-option")) {
      row.style.setProperty("--submenu-below-offset", `${bounds.bottom - row.getBoundingClientRect().top}px`);
    }
  }
}

window.addEventListener("resize", positionAddMenu);
window.addEventListener("resize", positionLabelPlacementMenu);
window.addEventListener("resize", positionFooterPopup);

function closeFooterMenu(restoreFocus) {
  ui.menu = "";
  showSettings(restoreFocus ? "[data-menu-toggle]" : undefined);
}

document.addEventListener("pointerdown", event => {
  const editorTrigger = content.querySelector(':is(.font-picker-trigger,.alignment-trigger,.metadata-text-icon,.date-format-trigger,.phone-menu-trigger,.boolean-trigger,.checkbox-preset-trigger,.list-option-grip,.footer-popup-anchor > button)[aria-expanded="true"]');
  if (editorTrigger && !editorTrigger.parentElement.contains(event.target)) setTextStyleMenu(editorTrigger, false);
  if (!ui.menu || event.target.closest(".add-menu-anchor")) return;
  ui.menu = "";
  content.querySelector(".add-menu")?.remove();
  const toggle = content.querySelector("[data-menu-toggle]");
  toggle?.setAttribute("aria-expanded", "false");
  toggle?.removeAttribute("aria-controls");
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && shadowDraft) {
    shadowDraft = null;
    showSettings("[data-open-shadow]");
    updatePreview();
    return;
  }
  if (event.key === "Escape") {
    const editorTrigger = content.querySelector(':is(.font-picker-trigger,.alignment-trigger,.metadata-text-icon,.date-format-trigger,.phone-menu-trigger,.boolean-trigger,.checkbox-preset-trigger,.list-option-grip,.footer-popup-anchor > button)[aria-expanded="true"]');
    if (editorTrigger) {
      setTextStyleMenu(editorTrigger, false);
      editorTrigger.focus();
    }
  }
  if (event.key === "Escape" && ui.menu) closeFooterMenu(true);
});

showSettings();
updatePreview();
