const STORAGE_KEY = "carepaw-state-v1";

const sampleState = {
  activePetId: "momo",
  filter: "all",
  activeLogType: "symptom",
  pets: [
    {
      id: "momo",
      name: "もも",
      species: "猫",
      age: 16,
      vet: "みどり動物病院",
      photo:
        "https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&w=900&q=80",
      note: "慢性腎臓病の経過観察中。食欲、水分、体重、服薬を家族で確認しています。",
      schedule: [
        { id: "s1", time: "08:00", title: "ラプロス", detail: "半錠", done: true },
        { id: "s2", time: "19:30", title: "皮下補液", detail: "120ml", done: false },
        { id: "s3", time: "21:00", title: "食欲確認", detail: "ドライ量を記録", done: false }
      ],
      logs: [
        {
          id: "l1",
          type: "weight",
          date: "2026-05-05T07:45",
          value: "4.1kg",
          memo: "先週より0.1kg減。食欲はやや落ちている。"
        },
        {
          id: "l2",
          type: "meal",
          date: "2026-05-05T08:20",
          value: "半分",
          memo: "ウェットは食べた。ドライは少し残した。"
        },
        {
          id: "l3",
          type: "symptom",
          date: "2026-05-04T22:10",
          value: "嘔吐",
          memo: "透明な液を少量。以後は落ち着いている。"
        },
        {
          id: "l4",
          type: "visit",
          date: "2026-05-02T10:30",
          value: "定期検査",
          memo: "BUN高め。次回は2週間後。食欲低下が続く場合は電話。"
        },
        {
          id: "l5",
          type: "med",
          date: "2026-05-05T08:00",
          value: "ラプロス",
          memo: "朝分完了。"
        }
      ]
    },
    {
      id: "sora",
      name: "そら",
      species: "犬",
      age: 13,
      vet: "ひなたペットクリニック",
      photo:
        "https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?auto=format&fit=crop&w=900&q=80",
      note: "心臓の薬を服用中。咳、散歩距離、呼吸数を中心に見ています。",
      schedule: [
        { id: "s4", time: "07:30", title: "心臓薬", detail: "1錠", done: true },
        { id: "s5", time: "18:00", title: "散歩", detail: "15分まで", done: false },
        { id: "s6", time: "21:30", title: "安静時呼吸数", detail: "1分測定", done: false }
      ],
      logs: [
        {
          id: "l6",
          type: "symptom",
          date: "2026-05-05T06:50",
          value: "咳",
          memo: "起床後に2回。食欲はあり。"
        },
        {
          id: "l7",
          type: "weight",
          date: "2026-05-04T19:00",
          value: "7.8kg",
          memo: "変化なし。"
        }
      ]
    }
  ]
};

const logTypes = [
  { id: "symptom", label: "症状", valueLabel: "症状", placeholder: "例: 咳、嘔吐、ふらつき" },
  { id: "med", label: "服薬", valueLabel: "薬", placeholder: "例: ラプロス 半錠" },
  { id: "meal", label: "食事", valueLabel: "食欲", placeholder: "例: 完食、半分、食べない" },
  { id: "stool", label: "排泄", valueLabel: "状態", placeholder: "例: 普通、軟便、尿少なめ" },
  { id: "weight", label: "体重", valueLabel: "体重", placeholder: "例: 4.1kg" },
  { id: "visit", label: "通院", valueLabel: "内容", placeholder: "例: 血液検査、ワクチン" }
];

const typeNames = {
  symptom: "症状",
  med: "服薬",
  meal: "食事",
  stool: "排泄",
  weight: "体重",
  visit: "通院"
};

const state = loadState();

const els = {
  petList: document.querySelector("#petList"),
  petPhoto: document.querySelector("#petPhoto"),
  petName: document.querySelector("#petName"),
  petSpecies: document.querySelector("#petSpecies"),
  petAge: document.querySelector("#petAge"),
  petVet: document.querySelector("#petVet"),
  petNote: document.querySelector("#petNote"),
  statWeight: document.querySelector("#statWeight"),
  statWeightDelta: document.querySelector("#statWeightDelta"),
  statAppetite: document.querySelector("#statAppetite"),
  statMealTime: document.querySelector("#statMealTime"),
  statMeds: document.querySelector("#statMeds"),
  statNextMed: document.querySelector("#statNextMed"),
  statAlert: document.querySelector("#statAlert"),
  statAlertTime: document.querySelector("#statAlertTime"),
  todayDate: document.querySelector("#todayDate"),
  scheduleList: document.querySelector("#scheduleList"),
  timeline: document.querySelector("#timeline"),
  logTypes: document.querySelector("#logTypes"),
  logForm: document.querySelector("#logForm"),
  logDate: document.querySelector("#logDate"),
  logValue: document.querySelector("#logValue"),
  valueLabel: document.querySelector("#valueLabel"),
  logMemo: document.querySelector("#logMemo"),
  reportPreview: document.querySelector("#reportPreview"),
  petDialog: document.querySelector("#petDialog"),
  petForm: document.querySelector("#petForm")
};

document.querySelector("#addPetButton").addEventListener("click", () => {
  els.petDialog.showModal();
});

document.querySelector("#closePetDialogButton").addEventListener("click", () => {
  els.petDialog.close();
});

document.querySelector("#printReportButton").addEventListener("click", () => {
  window.print();
});

document.querySelector("#copySummaryButton").addEventListener("click", async () => {
  const text = buildReportText(getActivePet());
  await copyText(text);
  document.querySelector("#copySummaryButton").textContent = "コピー済み";
  setTimeout(() => {
    document.querySelector("#copySummaryButton").textContent = "コピー";
  }, 1200);
});

document.querySelector("#exportCsvButton").addEventListener("click", exportCsv);

document.querySelectorAll(".segment").forEach((button) => {
  button.addEventListener("click", () => {
    state.filter = button.dataset.filter;
    saveState();
    render();
  });
});

els.logForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const pet = getActivePet();
  pet.logs.unshift({
    id: `log-${Date.now()}`,
    type: state.activeLogType,
    date: els.logDate.value,
    value: els.logValue.value.trim(),
    memo: els.logMemo.value.trim()
  });
  if (state.activeLogType === "med") {
    markMatchingMedicationDone(pet, els.logValue.value.trim());
  }
  els.logValue.value = "";
  els.logMemo.value = "";
  saveState();
  render();
});

els.petForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.querySelector("#newPetName").value.trim();
  const species = document.querySelector("#newPetSpecies").value;
  const age = Number(document.querySelector("#newPetAge").value);
  const vet = document.querySelector("#newPetVet").value.trim() || "未設定";
  const id = `pet-${Date.now()}`;
  state.pets.push({
    id,
    name,
    species,
    age,
    vet,
    photo:
      species === "犬"
        ? "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80"
        : "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=900&q=80",
    note: "体調の変化を家族で確認しています。",
    schedule: [],
    logs: []
  });
  state.activePetId = id;
  saveState();
  els.petForm.reset();
  els.petDialog.close();
  render();
});

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return structuredClone(sampleState);
  try {
    return JSON.parse(saved);
  } catch {
    return structuredClone(sampleState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getActivePet() {
  return state.pets.find((pet) => pet.id === state.activePetId) || state.pets[0];
}

function render() {
  const pet = getActivePet();
  if (!pet) return;
  renderPetList(pet);
  renderPetHero(pet);
  renderStats(pet);
  renderSchedule(pet);
  renderLogTypes();
  renderTimeline(pet);
  renderReport(pet);
  els.todayDate.textContent = formatDate(new Date().toISOString());
  document.querySelectorAll(".segment").forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === state.filter);
  });
}

function renderPetList(activePet) {
  els.petList.innerHTML = state.pets
    .map(
      (pet) => `
        <button class="pet-button ${pet.id === activePet.id ? "active" : ""}" data-pet-id="${pet.id}">
          <span class="pet-avatar"><img src="${pet.photo}" alt="" /></span>
          <span>
            <strong>${escapeHtml(pet.name)}</strong>
            <span>${escapeHtml(pet.species)}・${pet.age}歳</span>
          </span>
        </button>
      `
    )
    .join("");

  els.petList.querySelectorAll(".pet-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.activePetId = button.dataset.petId;
      saveState();
      render();
    });
  });
}

function renderPetHero(pet) {
  els.petPhoto.src = pet.photo;
  els.petPhoto.alt = `${pet.name}の写真`;
  els.petName.textContent = pet.name;
  els.petSpecies.textContent = pet.species;
  els.petAge.textContent = `${pet.age}歳`;
  els.petVet.textContent = pet.vet;
  els.petNote.textContent = pet.note;
}

function renderStats(pet) {
  const weights = pet.logs.filter((log) => log.type === "weight");
  const meals = pet.logs.filter((log) => log.type === "meal");
  const meds = pet.schedule.filter((item) => /薬|ラプロス|錠|服薬/.test(item.title + item.detail));
  const nextMed = meds.find((item) => !item.done);
  const alertLog = pet.logs.find((log) => log.type === "symptom");

  els.statWeight.textContent = weights[0]?.value || "未記録";
  els.statWeightDelta.textContent =
    weights.length > 1 ? `前回 ${weights[1].value}` : "次回通院まで記録";
  els.statAppetite.textContent = meals[0]?.value || "未記録";
  els.statMealTime.textContent = meals[0] ? formatDateTime(meals[0].date) : "食事後に入力";
  els.statMeds.textContent = `${meds.filter((item) => item.done).length}/${meds.length || 0}`;
  els.statNextMed.textContent = nextMed ? `${nextMed.time} ${nextMed.title}` : "本日分は完了";
  els.statAlert.textContent = alertLog?.value || "なし";
  els.statAlertTime.textContent = alertLog ? formatDateTime(alertLog.date) : "変化があれば記録";
}

function renderSchedule(pet) {
  if (!pet.schedule.length) {
    els.scheduleList.innerHTML = `<div class="empty-state">今日の予定はありません</div>`;
    return;
  }

  els.scheduleList.innerHTML = pet.schedule
    .map(
      (item) => `
      <div class="schedule-item">
        <div class="schedule-time">${escapeHtml(item.time)}</div>
        <div>
          <strong>${escapeHtml(item.title)}</strong>
          <span>${escapeHtml(item.detail)}</span>
        </div>
        <button class="check-button ${item.done ? "done" : ""}" data-schedule-id="${item.id}" aria-label="${item.title}を完了">
          ${item.done ? "✓" : "○"}
        </button>
      </div>
    `
    )
    .join("");

  els.scheduleList.querySelectorAll(".check-button").forEach((button) => {
    button.addEventListener("click", () => {
      const item = pet.schedule.find((entry) => entry.id === button.dataset.scheduleId);
      item.done = !item.done;
      if (item.done) {
        pet.logs.unshift({
          id: `log-${Date.now()}`,
          type: "med",
          date: toLocalInputValue(new Date()),
          value: item.title,
          memo: item.detail
        });
      }
      saveState();
      render();
    });
  });
}

function renderLogTypes() {
  els.logTypes.innerHTML = logTypes
    .map(
      (type) => `
      <button type="button" class="type-button ${type.id === state.activeLogType ? "active" : ""}" data-type="${type.id}">
        ${type.label}
      </button>
    `
    )
    .join("");

  const active = logTypes.find((type) => type.id === state.activeLogType);
  els.valueLabel.textContent = active.valueLabel;
  els.logValue.placeholder = active.placeholder;
  els.logDate.value = els.logDate.value || toLocalInputValue(new Date());

  els.logTypes.querySelectorAll(".type-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeLogType = button.dataset.type;
      saveState();
      renderLogTypes();
    });
  });
}

function renderTimeline(pet) {
  const logs = pet.logs
    .filter((log) => state.filter === "all" || log.type === state.filter)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (!logs.length) {
    els.timeline.innerHTML = `<div class="empty-state">表示できる記録がありません</div>`;
    return;
  }

  els.timeline.innerHTML = logs
    .map(
      (log) => `
      <article class="timeline-entry">
        <time class="entry-time">${formatDateTime(log.date)}</time>
        <div class="entry-body">
          <div><span class="entry-type">${typeNames[log.type] || log.type}</span></div>
          <strong>${escapeHtml(log.value)}</strong>
          <p>${escapeHtml(log.memo || "メモなし")}</p>
        </div>
      </article>
    `
    )
    .join("");
}

function renderReport(pet) {
  const recent = pet.logs.slice(0, 6);
  const symptoms = pet.logs.filter((log) => log.type === "symptom").slice(0, 3);
  const meds = pet.logs.filter((log) => log.type === "med").slice(0, 3);

  els.reportPreview.innerHTML = `
    <dl>
      <div><dt>名前</dt><dd>${escapeHtml(pet.name)}（${escapeHtml(pet.species)}・${pet.age}歳）</dd></div>
      <div><dt>病院</dt><dd>${escapeHtml(pet.vet)}</dd></div>
      <div><dt>直近症状</dt><dd>${symptoms.map((log) => `${formatDate(log.date)} ${log.value}`).join(" / ") || "なし"}</dd></div>
      <div><dt>服薬</dt><dd>${meds.map((log) => `${formatDate(log.date)} ${log.value}`).join(" / ") || "未記録"}</dd></div>
      <div><dt>記録</dt><dd>${recent.map((log) => `${formatDate(log.date)} ${typeNames[log.type]}: ${log.value}`).join("<br>")}</dd></div>
    </dl>
  `;
}

function buildReportText(pet) {
  const lines = [
    `CarePaw 通院メモ`,
    `名前: ${pet.name}（${pet.species}・${pet.age}歳）`,
    `かかりつけ: ${pet.vet}`,
    "",
    "直近の記録:"
  ];
  pet.logs.slice(0, 10).forEach((log) => {
    lines.push(`${formatDateTime(log.date)} ${typeNames[log.type]} ${log.value} ${log.memo || ""}`);
  });
  return lines.join("\n");
}

function exportCsv() {
  const pet = getActivePet();
  const rows = [["date", "pet", "type", "value", "memo"]];
  pet.logs.forEach((log) => {
    rows.push([log.date, pet.name, typeNames[log.type] || log.type, log.value, log.memo || ""]);
  });
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `carepaw-${pet.name}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function csvCell(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Local file previews may block clipboard access, so use the fallback below.
    }
  }

  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.left = "-9999px";
  document.body.appendChild(field);
  field.select();
  document.execCommand("copy");
  field.remove();
}

function markMatchingMedicationDone(pet, value) {
  const target = pet.schedule.find((item) => !item.done && value.includes(item.title));
  if (target) target.done = true;
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function formatDate(value) {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric"
  }).format(new Date(value));
}

function toLocalInputValue(date) {
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

render();
