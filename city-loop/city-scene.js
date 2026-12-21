"use strict";

(function () {
  const stationPoints = [
    [-0.5, 0.15], [-1.45, 0.52], [-2.4, 0.78], [-3.45, 0.42],
    [-4.45, 0.05], [-3.85, -0.82], [-2.95, -1.5], [-1.8, -1.72],
    [-0.65, -1.62], [0.55, -1.48], [1.65, -1.1], [2.55, -0.55],
    [3.45, -0.25], [4.1, 0.28], [4.62, 0.9], [3.75, 1.48]
  ];

  const islandOutline = [
    [-5.25, 0.12], [-4.9, 0.7], [-4.45, 0.92], [-3.9, 0.82], [-3.55, 1.5],
    [-2.8, 1.78], [-2.15, 1.5], [-1.5, 1.77], [-0.65, 1.48], [0.1, 1.66],
    [0.95, 1.35], [1.8, 1.48], [2.65, 1.15], [3.55, 0.98], [4.4, 0.54],
    [4.9, 0.18], [4.65, -0.48], [4.1, -0.78], [3.8, -1.24], [3.05, -1.48],
    [2.35, -1.27], [1.7, -1.62], [0.8, -1.72], [0.1, -1.51], [-0.75, -1.8],
    [-1.55, -1.58], [-2.35, -1.72], [-3.05, -1.4], [-3.62, -1.1], [-4.35, -0.82],
    [-4.7, -0.38]
  ];

  const palette = {
    water: "#84c4c0",
    waterSide: "#4c9f9b",
    land: "#c5dba9",
    landSide: "#94ba87",
    road: "#e8dfc7",
    route: "#dd655b",
    routeAlt: "#4b9e91",
    park: "#8fbd83",
    parkLight: "#a9ce91",
    tower: "#dce8e4",
    towerDark: "#9dbab3",
    shop: ["#de8f71", "#e7bc6c", "#7dada2", "#db7869", "#d9c28d"]
  };

  function create(canvas, stations) {
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) throw new Error("Canvas 2D is not available in this browser.");

    let width = 1;
    let height = 1;
    let pixelRatio = 1;
    let yaw = -0.52;
    let pitch = 0.76;
    let zoom = 1.12;
    let dragging = false;
    let lastPointer = { x: 0, y: 0 };
    let lastInteraction = 0;
    let selected = 0;
    let players = [];
    let frameId = 0;
    const target = [0, 0.12, 0];

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      pixelRatio = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    function project(point) {
      const dx = point[0] - target[0];
      const dy = point[1] - target[1];
      const dz = (point[2] - target[2]) * 1.15;
      const cosYaw = Math.cos(yaw);
      const sinYaw = Math.sin(yaw);
      const rotatedX = dx * cosYaw - dz * sinYaw;
      const rotatedZ = dx * sinYaw + dz * cosYaw;
      const cosPitch = Math.cos(pitch);
      const sinPitch = Math.sin(pitch);
      const rotatedY = dy * cosPitch - rotatedZ * sinPitch;
      const depth = 22 / zoom - dy * sinPitch - rotatedZ * cosPitch;
      const focalLength = Math.min(width, height) * 1.27;
      const scale = focalLength / Math.max(1, depth);
      return {
        x: width * 0.5 + rotatedX * scale,
        y: height * 0.51 - rotatedY * scale,
        depth
      };
    }

    function addPolygon(commands, points, fill, stroke, lineWidth) {
      const projected = points.map(project);
      if (projected.some((point) => point.depth <= 0)) return;
      commands.push({
        kind: "polygon",
        points: projected,
        fill,
        stroke: stroke || null,
        lineWidth: lineWidth || 1,
        depth: projected.reduce((sum, point) => sum + point.depth, 0) / projected.length
      });
    }

    function addLine(commands, points, stroke, lineWidth, dash) {
      const projected = points.map(project);
      if (projected.some((point) => point.depth <= 0)) return;
      commands.push({
        kind: "line",
        points: projected,
        stroke,
        lineWidth,
        dash: dash || [],
        depth: projected.reduce((sum, point) => sum + point.depth, 0) / projected.length
      });
    }

    function addBox(commands, x, z, boxWidth, boxDepth, boxHeight, color, baseY) {
      const y = baseY || 0;
      const x0 = x - boxWidth / 2;
      const x1 = x + boxWidth / 2;
      const z0 = z - boxDepth / 2;
      const z1 = z + boxDepth / 2;
      const y1 = y + boxHeight;
      const vertices = [
        [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1],
        [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]
      ];
      const lighter = tint(color, 1.12);
      const darker = tint(color, 0.79);
      addPolygon(commands, [vertices[0], vertices[1], vertices[5], vertices[4]], darker);
      addPolygon(commands, [vertices[1], vertices[2], vertices[6], vertices[5]], tint(color, 0.9));
      addPolygon(commands, [vertices[2], vertices[3], vertices[7], vertices[6]], darker);
      addPolygon(commands, [vertices[3], vertices[0], vertices[4], vertices[7]], tint(color, 0.88));
      addPolygon(commands, [vertices[4], vertices[5], vertices[6], vertices[7]], lighter);

      if (boxHeight > 0.85 && boxWidth > 0.24) {
        const floors = Math.min(5, Math.floor(boxHeight / 0.48));
        const windows = Math.max(2, Math.floor(boxWidth / 0.17));
        for (let floor = 0; floor < floors; floor += 1) {
          for (let windowIndex = 0; windowIndex < windows; windowIndex += 1) {
            const wx0 = x0 + boxWidth * (windowIndex + 0.24) / windows;
            const wx1 = Math.min(x1 - 0.03, wx0 + boxWidth * 0.22 / windows);
            const wy0 = y + 0.16 + floor * (boxHeight - 0.24) / floors;
            const wy1 = wy0 + 0.13;
            addPolygon(commands, [[wx0, wy0, z1 + 0.006], [wx1, wy0, z1 + 0.006], [wx1, wy1, z1 + 0.006], [wx0, wy1, z1 + 0.006]], "#eff2db");
          }
        }
      }
    }

    function addCone(commands, x, z, radius, coneHeight, color, segments) {
      const count = segments || 6;
      const base = [];
      const apex = [x, coneHeight, z];
      for (let index = 0; index < count; index += 1) {
        const angle = (Math.PI * 2 * index) / count;
        base.push([x + Math.cos(angle) * radius, 0.04, z + Math.sin(angle) * radius]);
      }
      for (let index = 0; index < count; index += 1) {
        addPolygon(commands, [base[index], base[(index + 1) % count], apex], tint(color, 0.9 + (index % 3) * 0.08));
      }
    }

    function addGroundCircle(commands, x, z, radius, color, y) {
      const points = [];
      for (let index = 0; index < 18; index += 1) {
        const angle = (Math.PI * 2 * index) / 18;
        points.push([x + Math.cos(angle) * radius, y || 0.035, z + Math.sin(angle) * radius]);
      }
      addPolygon(commands, points, color);
    }

    function addIsland(commands) {
      const bottom = islandOutline.map(([x, z]) => [x, -0.14, z]);
      const top = islandOutline.map(([x, z]) => [x, 0.02, z]);
      for (let index = 0; index < top.length; index += 1) {
        const next = (index + 1) % top.length;
        addPolygon(commands, [bottom[index], bottom[next], top[next], top[index]], palette.landSide);
      }
      addPolygon(commands, top, palette.land, "#a4bf91", 1.2);
    }

    function addTerrain(commands) {
      const waterTop = [];
      const waterBottom = [];
      for (let index = 0; index < 36; index += 1) {
        const angle = (Math.PI * 2 * index) / 36;
        waterTop.push([Math.cos(angle) * 6.25, -0.27, Math.sin(angle) * 3.7]);
        waterBottom.push([Math.cos(angle) * 6.25, -0.57, Math.sin(angle) * 3.7]);
      }
      for (let index = 0; index < waterTop.length; index += 1) {
        const next = (index + 1) % waterTop.length;
        addPolygon(commands, [waterBottom[index], waterBottom[next], waterTop[next], waterTop[index]], index % 2 ? "#438f8f" : palette.waterSide);
      }
      addPolygon(commands, waterTop, palette.water);
      const waterline = waterTop.map(([x, , z]) => [x * 0.965, -0.25, z * 0.95]);
      waterline.push(waterline[0]);
      addLine(commands, waterline, "rgba(224,248,232,.55)", 1.3);
      addIsland(commands);

      addGroundCircle(commands, -3.45, -0.12, 0.8, palette.park, 0.04);
      addGroundCircle(commands, -1.5, -1.25, 0.86, palette.parkLight, 0.045);
      addGroundCircle(commands, 2.85, -0.95, 0.64, "#9ac789", 0.045);
      addGroundCircle(commands, 4.38, 0.84, 0.48, "#a4c98f", 0.045);

      const route = stationPoints.map(([x, z]) => [x, 0.075, z]);
      route.push([stationPoints[0][0], 0.075, stationPoints[0][1]]);
      addLine(commands, route, "#f7f3e5", 8);
      addLine(commands, route, palette.route, 3.4);
      const alternateRoute = [
        [-4.55, 0.085, 0.03], [-3.45, 0.1, 0.42], [-2.4, 0.1, 0.78],
        [-1.4, 0.1, 0.72], [-0.5, 0.1, 0.15], [0.55, 0.1, -0.42],
        [1.65, 0.1, -1.1], [2.55, 0.1, -0.55], [3.45, 0.1, -0.25],
        [4.1, 0.1, 0.28], [3.75, 0.1, 1.48]
      ];
      addLine(commands, alternateRoute, palette.routeAlt, 1.8, [3, 5]);
    }

    function addShophouses(commands, x, z, count, spacing, colors) {
      for (let index = 0; index < count; index += 1) {
        const shopX = x + (index - (count - 1) / 2) * spacing;
        const color = colors[index % colors.length];
        addBox(commands, shopX, z, 0.38, 0.34, 0.55 + (index % 2) * 0.05, color, 0.04);
        addPolygon(commands, [
          [shopX - 0.23, 0.59, z - 0.19],
          [shopX + 0.23, 0.59, z - 0.19],
          [shopX + 0.23, 0.59, z + 0.19],
          [shopX - 0.23, 0.59, z + 0.19]
        ], "#d5b491");
        addPolygon(commands, [
          [shopX - 0.21, 0.61, z - 0.18],
          [shopX + 0.21, 0.61, z - 0.18],
          [shopX + 0.21, 0.61, z + 0.18],
          [shopX - 0.21, 0.61, z + 0.18]
        ], "#b96e5c");
      }
    }

    function addCityLandmarks(commands) {
      const skyline = [
        [-0.05, -0.04, 0.5, 0.48, 1.0, "#9dbab7"],
        [0.4, -0.12, 0.4, 0.46, 1.35, "#cad8d0"],
        [-1.25, -0.38, 0.42, 0.42, 0.8, "#d5c9ad"],
        [-1.9, 0.35, 0.4, 0.38, 0.68, "#c98c71"],
        [0.9, 0.45, 0.44, 0.43, 0.98, "#aac4b2"],
        [1.5, 0.05, 0.42, 0.45, 1.22, "#839da5"],
        [2.12, -0.25, 0.4, 0.4, 0.76, "#dfb777"]
      ];
      skyline.forEach(([x, z, w, d, h, color]) => addBox(commands, x, z, w, d, h, color, 0.04));

      const marinaX = -0.72;
      const marinaZ = 0.32;
      [-0.23, 0, 0.23].forEach((offset, index) => {
        addBox(commands, marinaX + offset, marinaZ, 0.17, 0.3, 1.28 + (index === 1 ? 0.12 : 0), "#d8e8e1", 0.04);
      });
      addBox(commands, marinaX, marinaZ, 0.88, 0.38, 0.12, "#d88c62", 1.36);

      addShophouses(commands, -2.0, 0.92, 4, 0.48, palette.shop);
      addShophouses(commands, 1.5, -0.72, 4, 0.46, ["#e6b874", "#df8873", "#9ebda3", "#d8b27f"]);

      const hdbColors = ["#d8d0b8", "#cfbfa8", "#a9beb0", "#dfd4ba"];
      for (let row = 0; row < 2; row += 1) {
        for (let column = 0; column < 3; column += 1) {
          addBox(commands, -3.8 + column * 0.46, 0.05 + row * 0.44, 0.34, 0.3, 0.72 + ((row + column) % 2) * 0.22, hdbColors[(row * 3 + column) % hdbColors.length], 0.05);
        }
      }

      for (let index = 0; index < 8; index += 1) {
        const angle = (index / 8) * Math.PI * 2;
        const treeX = -1.55 + Math.cos(angle) * (0.36 + (index % 2) * 0.14);
        const treeZ = -1.24 + Math.sin(angle) * (0.32 + (index % 2) * 0.1);
        addBox(commands, treeX, treeZ, 0.08, 0.08, 0.34, "#8d7558", 0.05);
        addCone(commands, treeX, treeZ, 0.22, 0.88 + (index % 3) * 0.12, index % 2 ? "#79a978" : "#8ab87b", 6);
      }

      for (let index = 0; index < 7; index += 1) {
        const treeX = -4.25 + index * 0.22;
        const treeZ = -0.08 + Math.sin(index * 1.2) * 0.42;
        addBox(commands, treeX, treeZ, 0.06, 0.06, 0.28, "#91765a", 0.05);
        addCone(commands, treeX, treeZ, 0.19, 0.74 + (index % 2) * 0.12, "#6f9d70", 5);
      }

      addBox(commands, 4.15, 1.25, 0.2, 0.2, 1.0, "#d8e4df", 0.05);
      addBox(commands, 3.56, 1.42, 0.95, 0.48, 0.4, "#e4d7bd", 0.05);
      addBox(commands, 4.55, 1.35, 0.62, 0.42, 0.26, "#d9e8dd", 0.05);
      addBox(commands, -0.3, 1.1, 0.5, 0.4, 0.78, "#a7bd9c", 0.05);
      addBox(commands, -0.3, 1.1, 0.12, 0.14, 1.12, "#628c77", 0.05);
    }

    function addStopMarkers(commands) {
      stationPoints.forEach(([x, z], index) => {
        const station = stations[index];
        const isHub = Boolean(station && station.hub);
        const radius = isHub ? 0.115 : 0.075;
        addGroundCircle(commands, x, z, radius + 0.035, "rgba(255,255,255,.92)", 0.09);
        addGroundCircle(commands, x, z, radius, isHub ? "#df625a" : "#357f71", 0.105);
      });

      players.forEach((player, index) => {
        const [x, z] = stationPoints[player.position];
        const offset = (index - (players.length - 1) / 2) * 0.16;
        const pawnX = x + offset;
        addGroundCircle(commands, pawnX, z, 0.19, "rgba(32,74,60,.18)", 0.12);
        addCylinder(commands, pawnX, z, 0.12, 0.28, player.color, 0.13);
        addCone(commands, pawnX, z, 0.12, 0.56, player.color, 7);
        const label = project([pawnX, 0.86, z]);
        commands.push({
          kind: "label",
          x: label.x,
          y: label.y,
          text: String(player.name || "?").trim().charAt(0).toUpperCase(),
          color: player.color,
          depth: label.depth - 0.01
        });
      });

      const [selectedX, selectedZ] = stationPoints[selected];
      const ring = [];
      for (let index = 0; index <= 28; index += 1) {
        const angle = (Math.PI * 2 * index) / 28;
        ring.push([selectedX + Math.cos(angle) * 0.27, 0.13, selectedZ + Math.sin(angle) * 0.27]);
      }
      addLine(commands, ring, "#fffdf1", 2);
      const selectedLabel = project([selectedX, 0.22, selectedZ]);
      commands.push({
        kind: "station-label",
        x: selectedLabel.x,
        y: selectedLabel.y,
        text: (stations[selected] && stations[selected].name) || "Singapore",
        depth: selectedLabel.depth - 0.02
      });
    }

    function addCylinder(commands, x, z, radius, cylinderHeight, color, baseY) {
      const segments = 8;
      const bottom = [];
      const top = [];
      for (let index = 0; index < segments; index += 1) {
        const angle = (Math.PI * 2 * index) / segments;
        bottom.push([x + Math.cos(angle) * radius, baseY, z + Math.sin(angle) * radius]);
        top.push([x + Math.cos(angle) * radius, baseY + cylinderHeight, z + Math.sin(angle) * radius]);
      }
      for (let index = 0; index < segments; index += 1) {
        addPolygon(commands, [bottom[index], bottom[(index + 1) % segments], top[(index + 1) % segments], top[index]], tint(color, 0.82 + (index % 3) * 0.08));
      }
      addPolygon(commands, top, tint(color, 1.12));
    }

    function tint(hex, amount) {
      const normalized = hex.replace("#", "");
      const value = Number.parseInt(normalized.length === 3 ? normalized.split("").map((part) => part + part).join("") : normalized, 16);
      const red = Math.min(255, Math.max(0, Math.round(((value >> 16) & 255) * amount)));
      const green = Math.min(255, Math.max(0, Math.round(((value >> 8) & 255) * amount)));
      const blue = Math.min(255, Math.max(0, Math.round((value & 255) * amount)));
      return `rgb(${red}, ${green}, ${blue})`;
    }

    function roundedRect(x, y, rectWidth, rectHeight, radius) {
      context.beginPath();
      context.moveTo(x + radius, y);
      context.lineTo(x + rectWidth - radius, y);
      context.quadraticCurveTo(x + rectWidth, y, x + rectWidth, y + radius);
      context.lineTo(x + rectWidth, y + rectHeight - radius);
      context.quadraticCurveTo(x + rectWidth, y + rectHeight, x + rectWidth - radius, y + rectHeight);
      context.lineTo(x + radius, y + rectHeight);
      context.quadraticCurveTo(x, y + rectHeight, x, y + rectHeight - radius);
      context.lineTo(x, y + radius);
      context.quadraticCurveTo(x, y, x + radius, y);
      context.closePath();
    }

    function drawCommand(command) {
      if (command.kind === "label") {
        context.beginPath();
        context.fillStyle = command.color;
        context.arc(command.x, command.y, 7, 0, Math.PI * 2);
        context.fill();
        context.lineWidth = 2;
        context.strokeStyle = "white";
        context.stroke();
        context.fillStyle = "white";
        context.font = "800 8px DM Sans, sans-serif";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(command.text, command.x, command.y + 0.4);
        return;
      }
      if (command.kind === "station-label") {
        context.font = "700 9px DM Sans, sans-serif";
        context.textAlign = "center";
        context.textBaseline = "bottom";
        const labelWidth = Math.min(width * 0.31, context.measureText(command.text).width + 18);
        const labelHeight = 21;
        const x = Math.max(5, Math.min(width - labelWidth - 5, command.x - labelWidth / 2));
        const y = Math.max(5, command.y - 24);
        context.fillStyle = "rgba(255,253,247,.94)";
        context.strokeStyle = "rgba(65,118,97,.26)";
        context.lineWidth = 1;
        roundedRect(x, y, labelWidth, labelHeight, 8);
        context.fill();
        context.stroke();
        context.fillStyle = "#315d53";
        context.fillText(command.text, x + labelWidth / 2, y + labelHeight - 5, labelWidth - 10);
        return;
      }

      context.beginPath();
      context.moveTo(command.points[0].x, command.points[0].y);
      for (let index = 1; index < command.points.length; index += 1) {
        context.lineTo(command.points[index].x, command.points[index].y);
      }
      if (command.kind === "line") {
        context.strokeStyle = command.stroke;
        context.lineWidth = command.lineWidth;
        context.lineCap = "round";
        context.lineJoin = "round";
        context.setLineDash(command.dash);
        context.stroke();
        context.setLineDash([]);
        return;
      }
      context.closePath();
      context.fillStyle = command.fill;
      context.fill();
      if (command.stroke) {
        context.strokeStyle = command.stroke;
        context.lineWidth = command.lineWidth;
        context.stroke();
      }
    }

    function render() {
      if (!width || !height) return;
      context.clearRect(0, 0, width, height);
      const commands = [];
      addTerrain(commands);
      addCityLandmarks(commands);
      addStopMarkers(commands);
      commands.sort((left, right) => right.depth - left.depth);
      commands.forEach(drawCommand);
    }

    function animate() {
      if (!dragging && Date.now() - lastInteraction > 4500) yaw += 0.00022;
      render();
      frameId = window.requestAnimationFrame(animate);
    }

    function onPointerDown(event) {
      dragging = true;
      lastInteraction = Date.now();
      lastPointer = { x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
    }

    function onPointerMove(event) {
      if (!dragging) return;
      const deltaX = event.clientX - lastPointer.x;
      const deltaY = event.clientY - lastPointer.y;
      yaw += deltaX * 0.008;
      pitch = Math.max(0.35, Math.min(1.22, pitch + deltaY * 0.006));
      lastPointer = { x: event.clientX, y: event.clientY };
      lastInteraction = Date.now();
      render();
    }

    function onPointerUp() {
      dragging = false;
      lastInteraction = Date.now();
    }

    function onWheel(event) {
      event.preventDefault();
      zoom = Math.max(0.72, Math.min(1.5, zoom * (event.deltaY < 0 ? 1.08 : 0.93)));
      lastInteraction = Date.now();
      render();
    }

    let observer = null;
    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(() => {
        resize();
        render();
      });
      observer.observe(canvas);
    } else {
      window.addEventListener("resize", resize);
    }
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    resize();
    frameId = window.requestAnimationFrame(animate);

    return {
      setPlayers(nextPlayers) {
        players = nextPlayers || [];
      },
      setSelectedStation(index) {
        selected = Math.max(0, Math.min(stationPoints.length - 1, index));
      },
      reset() {
        yaw = -0.52;
        pitch = 0.76;
        zoom = 1.12;
        lastInteraction = Date.now();
        render();
      },
      destroy() {
        if (observer) observer.disconnect();
        else window.removeEventListener("resize", resize);
        window.cancelAnimationFrame(frameId);
      }
    };
  }

  window.CityScene = { create };
})();
