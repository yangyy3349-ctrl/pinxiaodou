export interface BeadColor {
  code: string;
  hex: string;
  id: string;
  name: string;
  rgb: [number, number, number];
}

const hexToRgb = (hex: string): [number, number, number] => {
  const normalized = hex.replace("#", "");
  const value = Number.parseInt(normalized, 16);

  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const makeColor = (code: string, name: string, hex: string): BeadColor => ({
  code,
  hex,
  id: code.toLowerCase(),
  name,
  rgb: hexToRgb(hex),
});

export const beadColors: BeadColor[] = [
  makeColor("PX001", "奶油白", "#f7f1df"),
  makeColor("PX002", "瓷白", "#ffffff"),
  makeColor("PX003", "雾灰", "#c8c7be"),
  makeColor("PX004", "石墨灰", "#696d6a"),
  makeColor("PX005", "夜黑", "#202421"),
  makeColor("PX006", "樱桃红", "#c83b42"),
  makeColor("PX007", "番茄红", "#e84a3a"),
  makeColor("PX008", "珊瑚粉", "#f07b75"),
  makeColor("PX009", "桃粉", "#f2a7b4"),
  makeColor("PX010", "玫瑰紫", "#b95c88"),
  makeColor("PX011", "葡萄紫", "#704a86"),
  makeColor("PX012", "薰衣草", "#a99bd6"),
  makeColor("PX013", "靛蓝", "#344a87"),
  makeColor("PX014", "湖蓝", "#2778aa"),
  makeColor("PX015", "天空蓝", "#5bb8df"),
  makeColor("PX016", "冰蓝", "#a7ddec"),
  makeColor("PX017", "松石绿", "#1f9a9a"),
  makeColor("PX018", "薄荷绿", "#84cfaa"),
  makeColor("PX019", "叶绿", "#4f9a4d"),
  makeColor("PX020", "森林绿", "#255b35"),
  makeColor("PX021", "青苹果", "#9ac847"),
  makeColor("PX022", "柠檬黄", "#f4df45"),
  makeColor("PX023", "暖黄", "#f2ba44"),
  makeColor("PX024", "橙黄", "#ef8f2d"),
  makeColor("PX025", "南瓜橙", "#db672c"),
  makeColor("PX026", "赭棕", "#9d5634"),
  makeColor("PX027", "可可棕", "#633f2d"),
  makeColor("PX028", "焦糖", "#b98243"),
  makeColor("PX029", "米杏", "#dec49d"),
  makeColor("PX030", "肤粉", "#edc1a6"),
  makeColor("PX031", "橄榄", "#6f7b3d"),
  makeColor("PX032", "鼠尾草", "#9fb08f"),
  makeColor("PX033", "莓果", "#8e2f4f"),
  makeColor("PX034", "酒红", "#642638"),
  makeColor("PX035", "海军蓝", "#1f355e"),
  makeColor("PX036", "孔雀蓝", "#126d7b"),
  makeColor("PX037", "荧光绿", "#b4dc39"),
  makeColor("PX038", "荧光粉", "#ef5aa0"),
  makeColor("PX039", "金黄", "#dda526"),
  makeColor("PX040", "砖红", "#a74435"),
];

export const beadColorById = new Map(
  beadColors.map((color) => [color.id, color]),
);
