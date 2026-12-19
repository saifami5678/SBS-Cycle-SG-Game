"use strict";

const stations = [
  { name: "Marina Bay", short: "Marina Bay", icon: "🌆", type: "CITY HUB", hub: true, cost: 180, income: 20, offer: "Waterfront promenade", description: "A bright waterfront loop where skyline views, public art, and evening walks meet the city centre.", routes: ["bus", "bike", "car"], row: 1, col: 1 },
  { name: "Chinatown", short: "Chinatown", icon: "🥢", type: "HERITAGE", hub: false, cost: 125, income: 13, offer: "Hawker lunch", description: "Shophouse lanes, busy market streets, and beloved hawker favourites make this a delicious stop.", routes: ["bus", "bike"], row: 1, col: 2 },
  { name: "Tiong Bahru", short: "Tiong Bahru", icon: "☕", type: "NEIGHBOURHOOD", hub: false, cost: 115, income: 12, offer: "Kopi & kaya toast", description: "A laid-back neighbourhood of curved Streamline Moderne blocks, bookshops, bakeries, and kopi.", routes: ["bus", "bike"], row: 1, col: 3 },
  { name: "Queenstown", short: "Queenstown", icon: "🏘️", type: "HERITAGE", hub: false, cost: 105, income: 11, offer: "Estate heritage walk", description: "Explore one of Singapore's earliest public housing towns and its much-loved local food stops.", routes: ["bus", "car"], row: 1, col: 4 },
  { name: "Jurong Lake Gardens", short: "Jurong Lake", icon: "🪷", type: "CITY HUB", hub: true, cost: 150, income: 16, offer: "Lakeside garden trail", description: "A green western gateway with waterside paths, lawns, and gardens made for a slow afternoon.", routes: ["bus", "bike", "car"], row: 1, col: 5 },
  { name: "Clementi", short: "Clementi", icon: "🥬", type: "MARKET", hub: false, cost: 95, income: 10, offer: "Market breakfast", description: "Start the day with a warm breakfast and fresh produce at this lively heartland stop.", routes: ["bus", "bike"], row: 2, col: 5 },
  { name: "Bukit Timah", short: "Bukit Timah", icon: "🌳", type: "NATURE", hub: false, cost: 135, income: 14, offer: "Rainforest trail", description: "Trade the city rhythm for shaded paths and a walk among Singapore's native greenery.", routes: ["bike", "car"], row: 3, col: 5 },
  { name: "Botanic Gardens", short: "Botanic Gardens", icon: "🌺", type: "CITY HUB", hub: true, cost: 165, income: 18, offer: "National Orchid Garden", description: "A UNESCO-listed tropical garden with heritage trees, lakeside paths, and orchid collections.", routes: ["bus", "bike", "car"], row: 4, col: 5 },
  { name: "Orchard Road", short: "Orchard", icon: "🛍️", type: "SHOPPING", hub: false, cost: 155, income: 16, offer: "City shopping stroll", description: "A famous boulevard of department stores, shaded walkways, and plenty of places to recharge.", routes: ["bus", "car"], row: 5, col: 5 },
  { name: "Little India", short: "Little India", icon: "🪔", type: "HERITAGE", hub: false, cost: 130, income: 14, offer: "Spice & flower market", description: "Colourful shopfronts, garland stalls, and the aromas of South Asian cooking fill these streets.", routes: ["bus", "bike"], row: 5, col: 4 },
  { name: "Kampong Gelam", short: "Kampong Gelam", icon: "🕌", type: "CITY HUB", hub: true, cost: 155, income: 17, offer: "Arab Street craft walk", description: "A historic quarter of textile shops, independent makers, and vibrant lanes around the old city.", routes: ["bus", "bike", "car"], row: 5, col: 3 },
  { name: "Kallang Riverside", short: "Kallang", icon: "🚣", type: "WATERFRONT", hub: false, cost: 120, income: 12, offer: "Riverside paddle", description: "Open lawns and a breezy waterway make this an easygoing spot for an active city break.", routes: ["bike", "car"], row: 5, col: 2 },
  { name: "Katong–Joo Chiat", short: "Katong", icon: "🏠", type: "HERITAGE", hub: false, cost: 140, income: 15, offer: "Katong laksa", description: "Peranakan shophouse colours and the neighbourhood's famous laksa reward a little detour.", routes: ["bus", "bike"], row: 5, col: 1 },
  { name: "Bedok Reservoir", short: "Bedok Res.", icon: "🚴", type: "PARK", hub: false, cost: 100, income: 10, offer: "Reservoir loop", description: "A peaceful waterside path for cycling, jogging, or a picnic beneath the trees.", routes: ["bike", "car"], row: 4, col: 1 },
  { name: "Changi Village", short: "Changi Village", icon: "🍚", type: "COAST", hub: false, cost: 110, income: 11, offer: "Nasi lemak stop", description: "A relaxed coastal corner with a well-loved hawker centre and breezy seaside walks.", routes: ["bus", "car"], row: 3, col: 1 },
  { name: "Changi Airport", short: "Changi Airport", icon: "✈️", type: "CITY HUB", hub: true, cost: 190, income: 21, offer: "Garden layover", description: "A leafy eastern gateway where a garden pause makes even a short layover feel like a visit.", routes: ["bus", "bike", "car"], row: 2, col: 1 }
];

const colors = ["#3b9b88", "#ed8b72", "#738fc4", "#d8a13f"];
const avatarClasses = ["avatar-teal", "avatar-coral", "avatar-blue", "avatar-gold"];
const vehicleRules = {
  bus: { name: "Bus", dice: 1, cost: 5 },
  bike: { name: "Bicycle", dice: 3, cost: 0 },
  car: { name: "Car", dice: 4, cost: 12 }
};
const saveKey = "city-loop-sg-save";
const saveVersion = 1;
const cityEvents = [
  { id: "heritage-trail", title: "Heritage Open House", description: "Heritage stops reward curious visitors.", targetTypes: ["HERITAGE"], bonus: 12 },
  { id: "green-escapes", title: "Green Escape Month", description: "Nature and park stops give a little extra.", targetTypes: ["NATURE", "PARK"], bonus: 12 },
  { id: "island-waterfront", title: "Island Waterfront Festival", description: "Riverside and coastal visits earn a bonus.", targetTypes: ["WATERFRONT", "COAST"], bonus: 12 },
  { id: "city-hubs", title: "City Connections Week", description: "Arrivals at interchange hubs get a bonus.", targetTypes: ["CITY HUB"], bonus: 10 }
];

const $ = (selector) => document.querySelector(selector);
const board = $("#board");
const setupModal = $("#setup-modal");
const infoModal = $("#info-modal");
const endModal = $("#end-modal");
const rollButton = $("#roll-button");
const notice = $("#notice");

let game = null;
let selectedVehicle = "bus";
let selectedStation = 0;
let busy = false;
let cityScene = null;
let noticeTimer = 0;

function makeBoard() {
  board.innerHTML = `<div class="sea-island"></div><div class="island-center" aria-hidden="true">
    <svg class="sg-map-art" viewBox="0 0 320 180" role="presentation">
      <path class="sg-land" d="M17 79 31 71 39 59 55 61 67 50 84 54 94 42 111 47 124 39 142 47 156 40 170 49 186 45 198 54 215 49 228 57 245 54 260 63 279 61 291 70 302 76 297 86 305 94 292 103 286 114 270 117 258 128 242 125 229 136 210 132 196 143 178 138 161 147 145 140 126 145 108 136 90 140 76 129 61 132 50 120 37 121 31 109 20 106 23 95 14 88Z"/>
      <path class="sg-route sg-route-main" d="M28 91 C50 80 62 91 78 83 S104 70 119 82 S149 97 164 83 S193 70 207 83 S235 98 250 83 S276 73 291 84"/>
      <path class="sg-route sg-route-branch" d="M91 87 C97 105 115 111 131 103 S159 93 174 111 S207 120 223 104 S253 93 274 108"/>
      <path class="sg-sentosa" d="M160 153 C174 147 194 149 205 156 C198 163 174 165 159 160Z"/>
      <circle class="sg-map-stop" cx="47" cy="85" r="3.5"/><circle class="sg-map-stop" cx="94" cy="79" r="3.5"/>
      <circle class="sg-map-stop" cx="142" cy="91" r="3.5"/><circle class="sg-map-stop" cx="190" cy="79" r="3.5"/>
      <circle class="sg-map-stop" cx="239" cy="91" r="3.5"/><circle class="sg-map-stop" cx="279" cy="84" r="3.5"/>
      <text class="sg-map-label" x="160" y="126">SINGAPORE</text>
      <text class="sg-map-small" x="160" y="137">CITY CIRCUIT</text>
    </svg>
    <span class="center-sun"></span><span class="center-title">THE LION CITY</span>
    <span class="center-subtitle">16 STOPS · MANY WAYS TO GO</span>
    <span class="center-wave">〰 〰</span></div>`;
  const sceneCanvas = document.createElement("canvas");
  sceneCanvas.className = "city-canvas";
  sceneCanvas.setAttribute("aria-label", "Interactive 3D Singapore city map. Drag to orbit and scroll to zoom.");
  board.prepend(sceneCanvas);
  cityScene = window.CityScene.create(sceneCanvas, stations);
  board.classList.add("has-3d-scene");
  stations.forEach((station, index) => {
    const cell = document.createElement("div");
    cell.className = "station-cell";
    cell.style.gridRow = String(station.row);
    cell.style.gridColumn = String(station.col);
    cell.innerHTML = `<button class="station-card${station.hub ? " hub-card" : ""}" type="button" data-station="${index}" aria-label="Inspect ${station.name}${station.hub ? ", interchange hub" : ""}">
      <span class="station-topline"><span class="station-number">${String(index + 1).padStart(2, "0")}</span><span class="station-mini-icon">${station.hub ? "✳" : "•"}</span></span>
      <span class="station-emoji" aria-hidden="true">${station.icon}</span>
      <span class="station-short-name">${station.short}</span>
    </button>`;
    board.appendChild(cell);
  });
  board.addEventListener("click", (event) => {
    const button = event.target.closest("[data-station]");
    if (button) inspectStation(Number(button.dataset.station));
  });
  renderTokens();
}

function renderNameFields() {
  const count = Number($("#player-number").value);
  const prior = Array.from($("#name-fields").querySelectorAll("input")).map((input) => input.value);
  $("#name-fields").innerHTML = "";
  for (let i = 0; i < count; i += 1) {
    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 16;
    input.autocomplete = "off";
    input.setAttribute("aria-label", `Player ${i + 1} name`);
    input.placeholder = `Player ${i + 1}`;
    input.value = prior[i] || ["Ari", "Mika", "Sol", "Jules"][i];
    $("#name-fields").appendChild(input);
  }
}

function beginGame(names, months) {
  game = {
    players: names.map((name, index) => ({
      name: name.trim() || `Player ${index + 1}`,
      color: colors[index],
      avatar: avatarClasses[index],
      cash: 500,
      position: index * 4,
      owned: [],
      moves: 0
    })),
    months,
    maxDays: months * 30,
    daysUsed: 0,
    current: 0,
    ownership: Array(stations.length).fill(null),
    eventId: chooseCityEvent(null).id,
    pendingAdvance: false,
    pendingFinal: false,
    finished: false
  };
  selectedStation = 0;
  selectedVehicle = "bus";
  window.scrollTo(0, 0);
  $("#date-display").textContent = "Month 1 · Day 1";
  $("#day-display").textContent = `0 / ${game.maxDays} days travelled`;
  $("#turn-badge").textContent = "DAY 1";
  setupModal.classList.add("hidden");
  rollButton.disabled = false;
  $("#notice").textContent = "Choose a ride and roll to begin.";
  $("#dice-tray").innerHTML = '<span class="dice-placeholder">Your first roll awaits</span>';
  $("#move-distance").textContent = "";
  $("#roll-message").textContent = "Your city run begins.";
  $("#next-turn-button").hidden = true;
  setVehicle("bus");
  renderAll();
  inspectStation(game.players[0].position);
  saveGame();
}

function renderAll() {
  renderTokens();
  renderPlayers();
  renderTurn();
  renderCityEvent();
  if (game) $("#player-count").textContent = String(game.players.length);
}

function renderCityEvent() {
  const event = game && cityEvents.find((item) => item.id === game.eventId);
  const card = $("#city-event");
  card.hidden = !event;
  if (!event) return;
  $("#city-event-title").textContent = event.title;
  $("#city-event-copy").textContent = `${event.description} +${formatMoney(event.bonus)} on a matching arrival.`;
}

function renderTokens() {
  board.querySelectorAll(".player-token").forEach((token) => token.remove());
  board.querySelectorAll(".station-card").forEach((card, index) => {
    card.classList.toggle("current-stop", Boolean(game && game.players.some((player) => player.position === index)));
    card.classList.toggle("owned-card", Boolean(game && game.ownership[index] !== null));
    const existing = card.querySelector(".owner-dot");
    if (existing) existing.remove();
    if (game && game.ownership[index] !== null) {
      const ownerDot = document.createElement("i");
      ownerDot.className = "owner-dot";
      ownerDot.style.background = game.players[game.ownership[index]].color;
      card.appendChild(ownerDot);
    }
  });
  if (!game) {
    if (cityScene) cityScene.setPlayers([]);
    return;
  }
  if (cityScene) cityScene.setPlayers(game.players);
  game.players.forEach((player, index) => {
    const target = board.querySelector(`[data-station="${player.position}"]`);
    if (!target) return;
    const token = document.createElement("span");
    token.className = "player-token";
    token.style.background = player.color;
    token.style.transform = `rotate(-45deg) translate(${(index % 2) * 8}px, ${Math.floor(index / 2) * 8}px)`;
    const initial = document.createElement("span");
    initial.textContent = player.name.trim().charAt(0).toUpperCase();
    token.appendChild(initial);
    token.setAttribute("aria-label", `${player.name} is here`);
    target.appendChild(token);
  });
}

function renderPlayers() {
  if (!game) return;
  $("#player-list").innerHTML = game.players.map((player, index) => {
    const worth = player.cash + player.owned.reduce((total, stationIndex) => total + stations[stationIndex].cost, 0);
    return `<div class="player-row${index === game.current && !game.finished ? " is-active" : ""}">
      <span class="mini-avatar" style="background:${player.color}">${escapeHtml(player.name.charAt(0).toUpperCase())}</span>
      <span class="player-row-name">${escapeHtml(player.name)}</span>
      <span class="player-row-stat">${player.owned.length} ${player.owned.length === 1 ? "stop" : "stops"} · ${formatMoney(worth)}</span>
    </div>`;
  }).join("");
}

function renderTurn() {
  if (!game) return;
  const player = game.players[game.current];
  if (!player) return;
  const stop = stations[player.position];
  if (!stop.routes.includes(selectedVehicle)) selectedVehicle = stop.routes[0];
  setVehicle(selectedVehicle);
  $("#active-name").textContent = player.name;
  $("#active-cash").textContent = formatMoney(player.cash);
  $("#active-player .player-avatar").className = `player-avatar ${player.avatar}`;
  $("#active-player .player-avatar").textContent = player.name.charAt(0).toUpperCase();
  const displayDay = game.finished || game.pendingFinal ? game.maxDays : game.daysUsed + 1;
  $("#turn-badge").textContent = `DAY ${displayDay}`;
  const month = Math.min(Math.floor((displayDay - 1) / 30) + 1, game.months);
  const day = ((displayDay - 1) % 30) + 1;
  $("#date-display").textContent = `Month ${month} · Day ${day}`;
  $("#day-display").textContent = `${game.daysUsed} / ${game.maxDays} days travelled`;
  rollButton.disabled = game.finished || busy || game.pendingAdvance;
  $("#next-turn-button").hidden = !game.pendingAdvance;
  if (game.pendingAdvance) {
    $("#next-turn-button").innerHTML = game.pendingFinal ? "Finish city run <span>✦</span>" : "Next player <span>→</span>";
  }
  renderPlayers();
}

function inspectStation(index) {
  if (!Number.isInteger(index) || !stations[index]) return;
  selectedStation = index;
  if (cityScene) cityScene.setSelectedStation(index);
  const stop = stations[index];
  $("#station-title").textContent = stop.name;
  $("#station-type").textContent = stop.hub ? "HUB" : stop.type;
  $("#station-description").textContent = stop.description;
  $("#station-offer").innerHTML = `<span class="offer-icon">${stop.icon}</span><span>${stop.offer}</span>`;
  $("#station-income").textContent = stop.hub ? `+S$${stop.income} +S$5 hub` : `+S$${stop.income} / mo`;
  $("#station-value").textContent = formatMoney(stop.cost);
  $("#station-links").textContent = stop.routes.map((route) => vehicleRules[route].name).join(" · ");
  const owner = game ? game.ownership[index] : null;
  const claimButton = $("#claim-button");
  if (!game) {
    $("#station-owner").textContent = stop.hub ? "A shared hub · no owner yet" : "Unclaimed · ready to explore";
    claimButton.hidden = true;
  } else if (owner === null) {
    $("#station-owner").textContent = game.players[game.current].position === index ? "You have arrived · available to claim" : "Unclaimed · tap to visit";
    claimButton.textContent = `Claim for ${formatMoney(stop.cost)}  ↗`;
    claimButton.hidden = game.players[game.current].position !== index || game.finished;
    claimButton.disabled = game.players[game.current].cash < stop.cost;
  } else {
    $("#station-owner").textContent = `Owned by ${game.players[owner].name}${owner === game.current ? " · your stop" : ""}`;
    claimButton.hidden = true;
  }
}

function setVehicle(vehicle) {
  if (!vehicleRules[vehicle]) return;
  const activePlayer = game && game.players[game.current];
  const availableRoutes = activePlayer ? stations[activePlayer.position].routes : Object.keys(vehicleRules);
  if (!availableRoutes.includes(vehicle)) return;
  selectedVehicle = vehicle;
  document.querySelectorAll(".transport-option").forEach((button) => {
    const active = button.dataset.vehicle === vehicle;
    button.classList.toggle("selected", active);
    button.setAttribute("aria-pressed", String(active));
    button.disabled = !availableRoutes.includes(button.dataset.vehicle) || Boolean(game && (busy || game.pendingAdvance || game.finished));
  });
  $("#route-hint").textContent = activePlayer
    ? `At ${stations[activePlayer.position].name}: ${availableRoutes.map((route) => vehicleRules[route].name).join(" · ")}`
    : "Choose your starting stop to see its route connections.";
  const rule = vehicleRules[vehicle];
  $("#roll-summary").textContent = `${rule.dice} ${rule.dice === 1 ? "DIE" : "DICE"} · ${rule.dice}–${rule.dice * 6} STOPS`;
}

function rollDice(count) {
  return Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1);
}

function chooseCityEvent(previousId) {
  const options = cityEvents.filter((event) => event.id !== previousId);
  return options[Math.floor(Math.random() * options.length)];
}

function sleep(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function travel() {
  if (!game || game.finished || busy || game.pendingAdvance) return;
  const player = game.players[game.current];
  const ride = vehicleRules[selectedVehicle];
  busy = true;
  rollButton.disabled = true;
  if (player.cash < ride.cost) showToast(`The ${ride.name.toLowerCase()} fare goes on your travel tab.`);
  setVehicle(selectedVehicle);
  player.cash -= ride.cost;
  $("#dice-tray").classList.add("rolling");
  $("#dice-tray").innerHTML = Array.from({ length: ride.dice }, () => '<span class="die">·</span>').join("");
  $("#roll-message").textContent = `${player.name} is rolling…`;
  $("#move-distance").textContent = "";
  await sleep(520);
  const dice = rollDice(ride.dice);
  $("#dice-tray").classList.remove("rolling");
  $("#dice-tray").innerHTML = dice.map((value, index) => `<span class="die" style="animation-delay:${index * 70}ms">${value}</span>`).join("");
  const distance = dice.reduce((sum, value) => sum + value, 0);
  $("#roll-message").textContent = `${ride.name} · ${dice.join(" + ")}`;
  $("#move-distance").textContent = `${distance} ${distance === 1 ? "stop" : "stops"}`;
  updateNotice(`${player.name} moves ${distance} ${distance === 1 ? "stop" : "stops"} by ${ride.name.toLowerCase()}.`);
  for (let step = 0; step < distance; step += 1) {
    player.position = (player.position + 1) % stations.length;
    renderTokens();
    await sleep(step < 3 || step >= distance - 2 ? 80 : 36);
  }
  player.moves += 1;
  game.daysUsed += 1;
  const landed = stations[player.position];
  $("#date-display").textContent = `Month ${Math.min(Math.floor((game.daysUsed - 1) / 30) + 1, game.months)} · Day ${((game.daysUsed - 1) % 30) + 1}`;
  if (landed.hub) {
    player.cash += 5;
    updateNotice(`Arrived at ${landed.name}. Hub welcome bonus +S$5.`);
  }
  const cityEvent = cityEvents.find((event) => event.id === game.eventId);
  if (cityEvent && cityEvent.targetTypes.includes(landed.type)) {
    player.cash += cityEvent.bonus;
    updateNotice(`${cityEvent.title}: ${landed.name} earns a ${formatMoney(cityEvent.bonus)} city bonus.`);
  }
  const owner = game.ownership[player.position];
  if (owner !== null && owner !== game.current) {
    const fee = Math.max(5, Math.round(landed.income * 0.6));
    player.cash -= fee;
    game.players[owner].cash += fee;
    updateNotice(`${landed.name} belongs to ${game.players[owner].name}. Visit fee: ${formatMoney(fee)}.`);
  } else if (owner === game.current) {
    player.cash += 5;
    updateNotice(`Welcome back to ${landed.name}. Regulars leave an S$5 tip.`);
  }

  if (game.daysUsed % 30 === 0) {
    const payouts = [];
    game.players.forEach((traveller) => {
      let total = 0;
      traveller.owned.forEach((stationIndex) => {
        const stop = stations[stationIndex];
        total += stop.income + (stop.hub ? 5 : 0);
      });
      traveller.cash += total;
      if (total > 0) payouts.push(`${traveller.name} +${formatMoney(total)}`);
    });
    let monthNotice = payouts.length
      ? `Month's end! Neighbourhood income: ${payouts.join(" · ")}.`
      : "A month passes. No neighbourhood income this time.";
    if (game.daysUsed < game.maxDays) {
      game.eventId = chooseCityEvent(game.eventId).id;
      const nextEvent = cityEvents.find((event) => event.id === game.eventId);
      monthNotice += ` New city spotlight: ${nextEvent.title}.`;
    }
    updateNotice(monthNotice);
  }

  game.pendingAdvance = true;
  game.pendingFinal = game.daysUsed >= game.maxDays;
  renderAll();
  inspectStation(player.position);
  busy = false;
  rollButton.disabled = true;
  saveGame();
}

function claimStation() {
  if (!game || game.finished || busy || !game.pendingAdvance) return;
  const player = game.players[game.current];
  const stop = stations[selectedStation];
  if (player.position !== selectedStation || game.ownership[selectedStation] !== null) return;
  if (player.cash < stop.cost) {
    showToast(`Not quite enough to claim ${stop.name}.`);
    return;
  }
  player.cash -= stop.cost;
  player.owned.push(selectedStation);
  game.ownership[selectedStation] = game.current;
  showToast(`${stop.name} is now part of ${player.name}'s route.`);
  renderAll();
  inspectStation(selectedStation);
  saveGame();
}

function advanceTurn() {
  if (!game || game.finished || !game.pendingAdvance) return;
  if (game.pendingFinal) {
    game.finished = true;
    game.pendingAdvance = false;
    game.pendingFinal = false;
    renderAll();
    inspectStation(game.players[game.current].position);
    showEndGame();
    saveGame();
    return;
  }
  game.pendingAdvance = false;
  game.current = (game.current + 1) % game.players.length;
  renderAll();
  inspectStation(game.players[game.current].position);
  saveGame();
}

function showEndGame() {
  const rankings = game.players.map((player) => {
    const propertyValue = player.owned.reduce((total, index) => total + stations[index].cost, 0);
    return { player, score: player.cash + propertyValue, propertyValue };
  }).sort((a, b) => b.score - a.score);
  const winner = rankings[0];
  $("#winner-copy").textContent = `${winner.player.name} finishes the city run with the highest total of cash and neighbourhood value. Nice work exploring Singapore.`;
  $("#final-scores").innerHTML = rankings.map((result, index) => `
    <div class="score-row${index === 0 ? " winner" : ""}">
      <span>${index === 0 ? "✦ " : ""}${escapeHtml(result.player.name)}</span>
      <span>${formatMoney(result.score)} total</span>
    </div>`).join("");
  endModal.classList.remove("hidden");
}

function formatMoney(value) {
  const amount = Math.round(Math.abs(value));
  return value < 0 ? `-S$${amount}` : `S$${amount}`;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

function isValidSave(record) {
  if (!record || record.version !== saveVersion || !record.game || typeof record.game !== "object") return false;
  const saved = record.game;
  if (!Number.isInteger(saved.months) || saved.months < 1 || saved.months > 10
    || saved.maxDays !== saved.months * 30
    || !Number.isInteger(saved.daysUsed) || saved.daysUsed < 0 || saved.daysUsed > saved.maxDays
    || !Number.isInteger(saved.current)
    || !Array.isArray(saved.players) || saved.players.length < 2 || saved.players.length > 4
    || !Array.isArray(saved.ownership) || saved.ownership.length !== stations.length
    || !cityEvents.some((event) => event.id === saved.eventId)
    || typeof saved.pendingAdvance !== "boolean"
    || typeof saved.pendingFinal !== "boolean"
    || typeof saved.finished !== "boolean") return false;

  if (saved.current >= saved.players.length
    || !saved.ownership.every((owner) => owner === null || (Number.isInteger(owner) && owner >= 0 && owner < saved.players.length))) return false;

  const validPlayers = saved.players.every((player) =>
    player && typeof player.name === "string" && player.name.length > 0 && player.name.length <= 16
    && Number.isFinite(player.cash)
    && Number.isInteger(player.position) && player.position >= 0 && player.position < stations.length
    && Number.isInteger(player.moves) && player.moves >= 0
    && Array.isArray(player.owned)
    && player.owned.every((index) => Number.isInteger(index) && index >= 0 && index < stations.length)
    && new Set(player.owned).size === player.owned.length);
  if (!validPlayers) return false;

  const ownershipMatches = saved.players.every((player, owner) =>
    player.owned.every((stationIndex) => saved.ownership[stationIndex] === owner))
    && saved.ownership.every((owner, stationIndex) => owner === null || saved.players[owner].owned.includes(stationIndex));
  if (!ownershipMatches || saved.players.reduce((total, player) => total + player.moves, 0) !== saved.daysUsed) return false;

  if (saved.finished) return saved.daysUsed === saved.maxDays && !saved.pendingAdvance && !saved.pendingFinal;
  if (saved.daysUsed === saved.maxDays) return saved.pendingAdvance && saved.pendingFinal;
  return !saved.pendingFinal;
}

function updateResumeButton(savedGame) {
  const button = $("#resume-game-button");
  button.hidden = !savedGame;
  if (!savedGame) return;
  const displayedDay = Math.min(savedGame.daysUsed + 1, savedGame.maxDays);
  button.textContent = `Continue saved run · Day ${displayedDay} of ${savedGame.maxDays}`;
}

function removeSavedGame() {
  try {
    window.localStorage.removeItem(saveKey);
    updateResumeButton(null);
  } catch (error) {
    showToast(`Could not clear the saved run: ${error.message}`);
  }
}

function saveGame() {
  if (!game) return;
  if (game.finished) {
    removeSavedGame();
    return;
  }
  const record = {
    version: saveVersion,
    savedAt: Date.now(),
    game: {
      players: game.players.map((player) => ({
        name: player.name,
        cash: player.cash,
        position: player.position,
        owned: player.owned,
        moves: player.moves
      })),
      months: game.months,
      maxDays: game.maxDays,
      daysUsed: game.daysUsed,
      current: game.current,
      ownership: game.ownership,
      eventId: game.eventId,
      pendingAdvance: game.pendingAdvance,
      pendingFinal: game.pendingFinal,
      finished: game.finished
    }
  };
  try {
    window.localStorage.setItem(saveKey, JSON.stringify(record));
    updateResumeButton(record.game);
  } catch (error) {
    updateResumeButton(null);
    showToast(`Autosave is unavailable in this browser: ${error.message}`);
  }
}

function readSavedGame() {
  let raw;
  try {
    raw = window.localStorage.getItem(saveKey);
  } catch (error) {
    showToast(`Could not read the saved run: ${error.message}`);
    return null;
  }
  if (!raw) return null;

  let record;
  try {
    record = JSON.parse(raw);
  } catch (error) {
    removeSavedGame();
    showToast("The saved run could not be read and has been cleared.");
    return null;
  }
  if (!isValidSave(record)) {
    removeSavedGame();
    showToast("The saved run is incomplete or incompatible and has been cleared.");
    return null;
  }
  return record.game;
}

function refreshResumeButton() {
  updateResumeButton(readSavedGame());
}

function resumeGame() {
  const saved = readSavedGame();
  if (!saved) {
    updateResumeButton(null);
    return;
  }
  game = {
    ...saved,
    players: saved.players.map((player, index) => ({
      ...player,
      color: colors[index],
      avatar: avatarClasses[index],
      owned: [...player.owned]
    })),
    ownership: [...saved.ownership]
  };
  selectedStation = game.players[game.current].position;
  selectedVehicle = "bus";
  busy = false;
  setupModal.classList.add("hidden");
  $("#dice-tray").innerHTML = '<span class="dice-placeholder">Saved turn restored</span>';
  $("#move-distance").textContent = "";
  $("#roll-message").textContent = game.pendingAdvance ? "Your saved move is ready to resolve." : "Your city run continues.";
  updateNotice(game.pendingAdvance ? "Saved turn restored. Claim this stop or continue to the next player." : "Saved city run restored.");
  renderAll();
  inspectStation(selectedStation);
  showToast("Your saved city run is ready.");
}

function updateNotice(message) {
  notice.textContent = message;
}

function startNewVoyage() {
  endModal.classList.add("hidden");
  setupModal.classList.remove("hidden");
}

$("#duration-input").addEventListener("input", (event) => {
  $("#duration-value").textContent = event.target.value;
});
$("#player-number").addEventListener("change", renderNameFields);
$("#setup-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const names = Array.from($("#name-fields").querySelectorAll("input")).map((input) => input.value);
  beginGame(names, Number($("#duration-input").value));
});
$("#rules-button").addEventListener("click", () => infoModal.classList.remove("hidden"));
document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => $(`#${button.dataset.close}`).classList.add("hidden"));
});
document.querySelectorAll(".transport-option").forEach((button) => {
  button.addEventListener("click", () => setVehicle(button.dataset.vehicle));
});
rollButton.addEventListener("click", travel);
$("#claim-button").addEventListener("click", claimStation);
$("#next-turn-button").addEventListener("click", advanceTurn);
$("#reset-scene").addEventListener("click", () => {
  if (cityScene) cityScene.reset();
});
$("#new-voyage-button").addEventListener("click", startNewVoyage);
$("#resume-game-button").addEventListener("click", resumeGame);
$("#name-fields").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    $("#setup-form").requestSubmit();
  }
});

renderNameFields();
makeBoard();
inspectStation(selectedStation);
refreshResumeButton();
