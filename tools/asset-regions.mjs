// Coordinates measured on 362px-wide contact sheets. Rows store pixel edges, not resized images.
export const groups = [
  "late-environments",
  "early-environments",
  "baby-dino",
  "rex",
  "ptero",
  "stego",
  "brachio",
  "navigation",
  "props",
  "trico",
  "stickers",
  "arrival",
  "map",
  "expression",
  "facilitator",
  "lobby",
  "landing-ui",
  "action",
  "navigation-ui",
  "wisdom-river",
  "fossil",
  "journal",
  "valley",
  "paradise",
  "clearing",
  "entrance",
  "volcano",
  "cave",
];
export const characters = [
  "brachio",
  "rex",
  "baby-dino",
  "stego",
  "trico",
  "ptero",
];
export const regions = [];
function row(i, y, b, x, names, mode = "cell") {
  const labels = names.split(" ");
  if (x.length !== labels.length + 1) throw Error(names);
  labels.forEach((name, k) =>
    regions.push([i, name, [x[k], y, x[k + 1], b], mode]),
  );
}
function grid(i, ys, x, rows, mode) {
  rows.forEach((names, j) => row(i, ys[j], ys[j + 1], x, names, mode));
}
const two = [0, 181, 362],
  three = [0, 121, 241, 362],
  poseRows = [0, 112, 222, 316, 452];
grid(2, [0, 144, 287], three, ["smile laugh sleeping", "surprise wave cheer"]);
row(2, 288, 452, two, "quiet hatch");
grid(
  3,
  [0, 112, 225, 327, 452],
  two,
  ["smile happy", "laugh surprise", "sad wave", "sit jump"],
  "main",
);
grid(
  4,
  [0, 108, 216, 322, 452],
  [0, 199, 362],
  ["glide standing", "laugh curious", "sleep wave", "land spin"],
);
grid(
  5,
  poseRows,
  two,
  ["smile happy", "laugh surprise", "sleep wave", "sit jump"],
  "main",
);
grid(
  6,
  [0, 147, 288],
  three,
  ["smile happy laugh", "surprise calm wave"],
  "main",
);
row(6, 288, 452, [0, 174, 362], "sit jump", "main");
grid(
  9,
  [0, 110, 213, 317, 452],
  two,
  ["smile happy", "laugh surprise", "sleep wave", "sit jump"],
  "main",
);
row(10, 0, 146, [0, 127, 240, 362], "brachio rex baby-dino", "main");
row(10, 147, 272, [0, 125, 222, 362], "stego trico ptero", "main");
for (const [i, names] of [
  [0, ["wisdom river", "campfire facilitator"]],
  [1, ["arrival volcano", "cave fossil"]],
  [7, ["landing join", "lobby island"]],
]) {
  grid(i, [3, 135, 269], [3, 181, 359], names, "panel");
}
const emotions = ["happy", "calm", "sad", "tired", "surprised", "excited"];
const moves = ["stand", "wave", "sit", "jump", "walk", "celebrate"];
for (const [index, labels, x, y] of [
  [
    13,
    emotions,
    [46, 97, 151, 202, 254, 306, 362],
    [15, 64, 110, 154, 194, 234, 272],
  ],
  [
    17,
    moves,
    [10, 72, 132, 184, 241, 302, 362],
    [14, 63, 111, 153, 195, 235, 272],
  ],
]) {
  grid(
    index,
    y,
    x,
    characters.map((c) => labels.map((l) => c + "-" + l).join(" ")),
  );
  row(index, 0, 14, x, labels.map((l) => "label-" + l).join(" "));
}
row(16, 0, 177, [0, 235], "logo", "main");
row(16, 30, 124, [235, 289, 362], "sound settings", "main");
row(
  16,
  136,
  164,
  [249, 271, 289, 305, 332],
  "selected stone-1 stone-2 stone-3",
);
row(16, 187, 272, [0, 201, 362], "start arrival-heading", "main");
row(11, 0, 120, [0, 232], "weather-panel");
row(11, 0, 158, [232, 362], "hatchling");
grid(
  11,
  [120, 192, 272],
  [0, 85, 155, 229],
  ["sunny partly-cloudy rainy", "stormy rainbow foggy"],
);
row(11, 168, 267, [230, 362], "next");
row(14, 0, 126, [0, 87, 258], "master dashboard");
grid(
  14,
  [0, 15, 31, 47, 64, 94],
  [260, 362],
  ["stage-one", "stage-two", "stage-three", "stage-four", "timer"],
);
row(14, 94, 111, [260, 311, 362], "pause resume");
row(14, 111, 134, [260, 362], "next-stage");
row(14, 126, 202, [0, 145], "announce");
row(14, 127, 154, [145, 230], "participants");
row(14, 154, 202, [145, 231, 303], "room archive");
grid(14, [150, 176, 202], [304, 362], ["export", "settings"]);
row(14, 202, 243, [0, 97, 184, 277, 362], "wood stone paper rope-board");
row(
  14,
  243,
  272,
  [0, 37, 73, 104, 132, 155, 177, 204, 231, 259, 288, 306, 323, 341, 362],
  "volcano cave tent bush rock leaves sign fire fossil paw check alert close star",
);
row(15, 0, 167, [0, 93], "menu");
grid(
  15,
  [0, 38, 68, 99, 131],
  [95, 228],
  ["map", "journal", "members", "ready"],
);
row(15, 131, 155, [95, 161, 226], "waiting ready-small");
row(15, 0, 73, [228, 362], "room-code");
row(15, 73, 222, [228, 362], "notice");
row(15, 167, 272, [0, 100], "master");
grid(
  15,
  [155, 190, 225],
  [100, 144, 188, 226],
  ["red rex brachio", "trico stego brachio-music"],
);
row(
  15,
  225,
  272,
  [90, 133, 179, 239, 263, 285, 305, 330, 362],
  "sign fire board check alert lock crown flag",
);
row(18, 0, 103, [0, 110], "code");
grid(18, [103, 137, 164], [0, 110], ["join", "continue"]);
row(18, 0, 41, [110, 260, 304, 362], "stage paw footprints");
row(18, 41, 188, [110, 260], "choose");
grid(
  18,
  [42, 90, 137, 187],
  [260, 308, 362],
  ["selected tile-1", "tile-2 tile-3", "tile-4 tile-5"],
);
row(
  18,
  188,
  272,
  [0, 62, 118, 167, 228, 287, 362],
  "brachio rex baby-dino stego trico ptero",
);
row(18, 164, 186, [0, 110], "pages");
row(19, 0, 33, [0, 180, 362], "wisdom river");
row(19, 33, 138, [0, 105], "tree");
row(
  19,
  34,
  101,
  [104, 144, 182, 223, 269, 313, 362],
  "knowledge learning growth keep leave start",
);
row(19, 101, 159, [105, 160, 218, 294, 362], "pot watering-can basket sprout");
row(19, 138, 272, [0, 93], "brachio");
row(19, 159, 272, [93, 178], "rex");
row(19, 159, 226, [178, 362], "bridge");
row(19, 226, 272, [220, 362], "next");
row(20, 0, 48, [0, 220], "heading");
row(20, 48, 148, [0, 113, 227], "stego chest");
row(20, 0, 148, [227, 362], "achievements");
row(20, 148, 198, [0, 80, 155, 222, 310], "shell skull print ribs");
row(20, 198, 272, [0, 103, 178, 245, 362], "dig shovel medal next");
row(21, 0, 142, [0, 168], "journal");
row(
  21,
  0,
  27,
  [168, 216, 261, 304, 362],
  "overview issues personal achievements",
);
row(21, 27, 45, [168, 216, 261], "knowledge evaluation");
row(21, 45, 142, [168, 276, 362], "summary takeaways");
row(21, 142, 184, [72, 151, 213, 340], "campfire star button");
row(21, 184, 272, [0, 362], "group");
row(26, 0, 218, [0, 177], "panel");
row(26, 0, 100, [177, 274, 362], "backpack rex");
grid(
  26,
  [100, 132, 160, 188, 218],
  [177, 268, 362],
  [
    "workload pressure",
    "requirement technical",
    "communication support",
    "deadline other",
  ],
);
row(26, 218, 272, [0, 215, 362], "text next");
row(27, 0, 120, [0, 177, 362], "cave reflection");
row(27, 120, 192, [120, 197, 271, 362], "purple blue gold");
row(27, 120, 272, [0, 120], "trico");
row(27, 192, 272, [120, 232, 362], "letter save");
row(8, 0, 90, [0, 115, 192, 266], "logo start join");
grid(8, [0, 50, 90], [266, 312, 362], ["checked tile", "rex-1 rex-2"]);
row(
  8,
  90,
  156,
  [0, 50, 102, 144, 206, 254, 318],
  "brachio rex baby-dino stego trico ptero",
);
row(8, 90, 205, [318, 362], "menu");
row(
  8,
  156,
  204,
  [0, 37, 69, 99, 132, 166, 199, 227, 257, 285, 317],
  "pin-check pin-book pin-crystal pin-fire pin-cup lock-check lock-book lock-crystal lock-fire lock-cup",
);
row(
  8,
  204,
  255,
  [0, 34, 61, 87, 115, 143, 180, 246],
  "sun cloud-sun cloud rain lightning rainbow backpack",
);
grid(
  8,
  [204, 231, 255],
  [246, 282, 320, 362],
  ["paw settings keyboard", "people calendar target"],
);
row(
  8,
  255,
  299,
  [0, 33, 60, 88, 111, 134, 159, 192, 230, 261, 295, 362],
  "purple blue gold q a r ammonite skull footprint shovel chest",
);
row(
  8,
  299,
  342,
  [0, 29, 52, 77, 108, 143, 190, 219, 249, 286, 362],
  "seeds seedling start-seed sprout sapling tree pot small-pot planted watering-can",
);
row(
  8,
  342,
  378,
  [0, 34, 65, 96, 142, 186, 231, 278, 320, 362],
  "keep leave play pool river bridge rope-bridge fire tent",
);
row(
  8,
  378,
  410,
  [0, 39, 70, 102, 134, 166, 203, 232, 259, 287, 320, 362],
  "paw-tab journal people-tab cup book plant star ring comet sparks jar",
);
row(
  8,
  410,
  452,
  [0, 38, 71, 102, 132, 162, 190, 235, 261, 284, 307, 332, 362],
  "members weather seed stats trophy clipboard trend arrows gear download share help",
);
