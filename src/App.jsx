import { useMemo, useState } from "react";

function copyText(text) {
  navigator.clipboard.writeText(text);
  alert("コピーしました");
}

function convertRaw(text) {
  const lines = String(text)
    .split("\n")
    .map((l) => l.replace(/\t/g, " ").trim())
    .filter(Boolean);

  const winMap = {};
  const placeMap = {};
  let mode = "win";

  const isHeaderLine = (line) => {
    return (
      line.includes("枠") ||
      line.includes("馬") ||
      line.includes("番") ||
      line.includes("印") ||
      line.includes("選択") ||
      line === "オッズ" ||
      line === "単勝" ||
      line === "複勝"
    );
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.includes("複勝")) {
      mode = "place";
      continue;
    }

    if (isHeaderLine(line)) {
      continue;
    }

    const numMatch = line.match(/^(\d+)\s+(\d+)$/);
    if (!numMatch) {
      continue;
    }

    const horseNum = numMatch[2];

    let j = i + 1;
    while (j < lines.length && isHeaderLine(lines[j])) {
      j++;
    }
    if (j >= lines.length) {
      continue;
    }

    const nextLine = lines[j];

    if (mode === "win") {
      const m = nextLine.match(/^(.+?)\s+([\d.]+)$/);
      if (m) {
        const name = m[1].trim();
        const odds = m[2].trim();
        winMap[horseNum] = { name, odds };
      }
    } else {
      const m = nextLine.match(/^(.+?)\s+([\d.]+)\s*-\s*([\d.]+)$/);
      if (m) {
        const name = m[1].trim();
        const low = m[2].trim();
        const high = m[3].trim();
        placeMap[horseNum] = {
          name,
          odds: `${low}-${high}`,
        };
      }
    }
  }

  const nums = Array.from(
    new Set([...Object.keys(winMap), ...Object.keys(placeMap)])
  )
    .map(Number)
    .sort((a, b) => a - b);

  return nums
    .map((num) => {
      const w = winMap[num] || { name: "", odds: "" };
      const p = placeMap[num]?.odds || "";
      const name = w.name || placeMap[num]?.name || "";
      return `${num},${name},${w.odds},${p}`;
    })
    .join("\n");
}

function parseConverted(text) {
  return String(text)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [num = "", name = "", win = "", place = ""] = line.split(",");
      return { num, name, win, place };
    });
}

export default function App() {
  const [rawText, setRawText] = useState(`単勝
枠	馬
番	印	選択	馬名	オッズ
1	1	
ラヴィッジ	27.8
2	2	
サンブル	1.6

複勝
枠	馬
番	印	選択	馬名	オッズ
1	1	
ラヴィッジ	2.0 - 3.9
2	2	
サンブル	1.1 - 1.5`);

  const [convertedText, setConvertedText] = useState("");

  const previewRows = useMemo(() => parseConverted(convertedText), [convertedText]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0d1117",
        color: "white",
        padding: 20,
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <h1 style={{ marginTop: 0, marginBottom: 8 }}>単勝・複勝オッズ整形サイト</h1>
        <p style={{ color: "#9da7b3", marginBottom: 20 }}>
          生データをそのまま貼るだけで、EV計算用の形式に変換します。
        </p>

        <div style={boxStyle}>
          <h2>1. 生データ</h2>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={16}
            style={textareaStyle}
            placeholder="単勝・複勝の生データを貼ってください"
          />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
            <button
              onClick={() => setConvertedText(convertRaw(rawText))}
              style={mainBtn}
            >
              変換する
            </button>
            <button
              onClick={() => setRawText("")}
              style={subBtn}
            >
              入力を消す
            </button>
          </div>
        </div>

        <div style={boxStyle}>
          <h2>2. 変換結果</h2>
          <textarea
            value={convertedText}
            readOnly
            rows={12}
            style={textareaStyle}
            placeholder="ここに変換結果が出ます"
          />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
            <button
              onClick={() => copyText(convertedText)}
              style={mainBtn}
            >
              コピー
            </button>
            <button
              onClick={() => setConvertedText("")}
              style={subBtn}
            >
              結果を消す
            </button>
          </div>
        </div>

        <div style={boxStyle}>
          <h2>3. 確認用プレビュー</h2>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={th}>馬番</th>
                  <th style={th}>馬名</th>
                  <th style={th}>単勝</th>
                  <th style={th}>複勝</th>
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row, i) => (
                  <tr key={i}>
                    <td style={td}>{row.num}</td>
                    <td style={td}>{row.name}</td>
                    <td style={td}>{row.win}</td>
                    <td style={td}>{row.place}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={boxStyle}>
          <h2>4. 出力形式</h2>
          <div style={{ color: "#c9d1d9", lineHeight: 1.7 }}>
            <div>この形式で出力されます。</div>
            <pre
              style={{
                marginTop: 10,
                background: "#11141a",
                padding: 12,
                borderRadius: 10,
                overflowX: "auto",
              }}
            >
{`1,ラヴィッジ,27.8,2.0-3.9
2,サンブル,1.6,1.1-1.5`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

const boxStyle = {
  background: "#161b22",
  border: "1px solid #30363d",
  borderRadius: 12,
  padding: 16,
  marginBottom: 16,
};

const textareaStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: 12,
  borderRadius: 10,
  border: "1px solid #30363d",
  background: "#0d1117",
  color: "white",
  fontSize: 14,
  lineHeight: 1.5,
};

const mainBtn = {
  border: "none",
  borderRadius: 10,
  background: "#238636",
  color: "#fff",
  padding: "10px 14px",
  fontWeight: 700,
  cursor: "pointer",
};

const subBtn = {
  border: "1px solid #30363d",
  borderRadius: 10,
  background: "#21262d",
  color: "#fff",
  padding: "10px 14px",
  cursor: "pointer",
};

const th = {
  borderBottom: "1px solid #30363d",
  padding: 10,
  textAlign: "left",
};

const td = {
  borderBottom: "1px solid #30363d",
  padding: 8,
};