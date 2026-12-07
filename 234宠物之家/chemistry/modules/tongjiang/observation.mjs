import { observations } from "./observation-data.mjs";

const byId = id => document.getElementById(id);
const key = new URLSearchParams(location.search).get("lesson");
const lesson = Object.hasOwn(observations, key) && observations[key];

function shape(className, text = "") {
  const element = document.createElement("div");
  element.className = className;
  element.textContent = text;
  return element;
}

function ion(text, tint) {
  const result = shape("ion", text);
  if (tint) result.style.setProperty("--tint", tint);
  return result;
}

function model([kind, value, extra]) {
  const drawing = document.createDocumentFragment();
  switch (kind) {
    case "paper": {
      const strip = shape("sample");
      strip.style.setProperty("--paper", value);
      drawing.append(strip);
      break;
    }
    case "bottle": {
      const bottle = shape("bottle");
      const water = shape("fill");
      water.style.setProperty("--level", value);
      water.style.setProperty("--fluid", "#67babb");
      bottle.append(water);
      drawing.append(bottle);
      break;
    }
    case "ion":
      drawing.append(ion(value, extra));
      break;
    case "transfer":
      drawing.append(ion(value, "#b4dfe4"), shape("flow", "→"), ion(extra, "#e8c69f"));
      break;
    case "atoms": {
      const molecule = shape("molecule");
      const atoms = value.split(",");
      for (const symbol of atoms) {
        const atom = shape(atoms.length > 2 && symbol === "O" ? "atom terminal" : "atom", symbol);
        atom.style.setProperty("--tint", { N: "#326f9d", O: "#b53f44", Br: "#954736" }[symbol]);
        molecule.append(atom);
      }
      drawing.append(molecule);
      break;
    }
    case "membrane":
      drawing.append(ion(value, "#c5dfdf"), shape("flow", extra ? "→" : "⊣"), shape("membrane"));
      if (extra) drawing.append(ion(value, "#c5dfdf"));
      break;
  }
  return drawing;
}

function showState(index) {
  const state = lesson.states[index];
  for (const [number, button] of [...byId("states").children].entries()) {
    button.setAttribute("aria-pressed", String(number === index));
  }
  byId("stage-title").textContent = state.name;
  byId("figure").replaceChildren(model(state.diagram));
  byId("caption").textContent = state.caption;
  byId("reading").textContent = state.text;
  byId("notation").textContent = state.note;
}

if (lesson) {
  document.title = lesson.title + " · 铜匠实验室";
  byId("title").textContent = lesson.title;
  byId("question").textContent = lesson.question;
  byId("prompt").textContent = lesson.prompt;
  byId("answer").textContent = lesson.answer;
  lesson.states.forEach((state, index) => {
    const button = document.createElement("button");
    button.textContent = state.name;
    button.type = "button";
    button.addEventListener("click", () => showState(index));
    byId("states").append(button);
  });
  byId("answer-button").addEventListener("click", event => {
    const answer = byId("answer");
    answer.hidden = !answer.hidden;
    event.currentTarget.setAttribute("aria-expanded", String(!answer.hidden));
    event.currentTarget.textContent = answer.hidden ? "查看解释" : "收起解释";
  });
  showState(0);
} else {
  document.querySelector(".layout").hidden = true;
  byId("title").textContent = "未找到这节课";
  const link = document.createElement("a");
  link.href = "../../";
  link.textContent = "返回化学实验室";
  byId("question").append(link);
}
